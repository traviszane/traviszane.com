import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { handleCards } from "./cards/worker";
import { dumpResponse } from "./dump/worker";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => ((m as { default?: ServerEntry }).default ?? (m as unknown as ServerEntry)),
    );
  }
  return serverEntryPromise;
}

function brandedErrorResponse(): Response {
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isCatastrophicSsrErrorBody(body: string, responseStatus: number): boolean {
  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return false;
  }

  if (!payload || Array.isArray(payload) || typeof payload !== "object") {
    return false;
  }

  const fields = payload as Record<string, unknown>;
  const expectedKeys = new Set(["message", "status", "unhandled"]);
  if (!Object.keys(fields).every((key) => expectedKeys.has(key))) {
    return false;
  }

  return (
    fields.unhandled === true &&
    fields.message === "HTTPError" &&
    (fields.status === undefined || fields.status === responseStatus)
  );
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isCatastrophicSsrErrorBody(body, response.status)) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return brandedErrorResponse();
}

/** Baseline protections for the main site's pages (the cards host sets its own, stricter set). */
function withSecurityHeaders(response: Response): Response {
  const out = new Response(response.body, response);
  const h = out.headers;
  if (!h.has("X-Content-Type-Options")) h.set("X-Content-Type-Options", "nosniff");
  if (!h.has("Referrer-Policy")) h.set("Referrer-Policy", "strict-origin-when-cross-origin");
  if (!h.has("X-Frame-Options")) h.set("X-Frame-Options", "SAMEORIGIN");
  if (!h.has("Strict-Transport-Security")) h.set("Strict-Transport-Security", HSTS);
  if (!h.has("Content-Security-Policy"))
    h.set("Content-Security-Policy", "frame-ancestors 'self'; base-uri 'self'; object-src 'none'");
  if (!h.has("Permissions-Policy"))
    h.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  return out;
}

const HSTS = "max-age=31536000";
const isLocal = (host: string) => /(^|\.)localhost$|^127\.0\.0\.1$|^\[::1\]$/.test(host);

/** Plain-HTTP visits get sent to HTTPS (so nothing, e.g. the cards password, is ever sent unencrypted). */
function httpsRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  // `wrangler dev` rewrites local requests to the live hostname, so also skip when the visitor is
  // this machine (Cloudflare always sets CF-Connecting-IP to the real visitor's address).
  const ip = request.headers.get("CF-Connecting-IP") ?? "";
  if (url.protocol !== "http:" || isLocal(url.hostname) || ip === "127.0.0.1" || ip === "::1") return null;
  url.protocol = "https:";
  return new Response(null, { status: 301, headers: { Location: url.toString(), "Strict-Transport-Security": HSTS } });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const toHttps = httpsRedirect(request);
      if (toHttps) return toHttps;
      // Dump Studio (dump.traviszane.com): the photo app and its private looks, before the app.
      const dump = await dumpResponse(request, env);
      if (dump) return dump;
      const handler = await getServerEntry();
      // Holiday cards (cards.traviszane.com): password gate, pages and files, before the app.
      const cards = await handleCards(request, env);
      if (cards) {
        if (cards.headers.has("Strict-Transport-Security")) return cards;
        const out = new Response(cards.body, cards);
        out.headers.set("Strict-Transport-Security", HSTS);
        return out;
      }
      const response = await handler.fetch(request, env, ctx);
      return withSecurityHeaders(await normalizeCatastrophicSsrResponse(response));
    } catch (error) {
      console.error(error);
      return withSecurityHeaders(brandedErrorResponse());
    }
  },
};
