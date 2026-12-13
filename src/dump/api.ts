// Dump Studio at dump.traviszane.com. Runs in src/server.ts BEFORE TanStack. On the dump host it
// answers every request itself (the main site's React app never renders there):
//
//   /                      the app (one self-contained page, src/dump/app.html). Public.
//   GET  /me/status        {"signedIn": bool}
//   POST /me/login         {"password"} → signed cookie `tz_dump`
//   POST /me/logout        clears the cookie
//   GET  /me/looks         {"looks": [id, …]}                       (signed in)
//   GET  /me/looks/<id>    one look (JSON)                           (signed in)
//   PUT  /me/looks/<id>    save one look                             (signed in)
//   DELETE /me/looks/<id>  delete one look                           (signed in)
//
// Photos never reach the server: the app edits them in the browser, and the page's security
// policy only lets it talk to this host. Only the owner's looks (color LUTs) are stored, in the
// private R2 bucket under dump/looks/, behind DUMP_PASSWORD.
import {
  clearTries,
  clearedCookie,
  kvTryStore,
  lockedFor,
  memoryTryStore,
  passwordMatches,
  readCookie,
  recordWrongTry,
  sessionCookie,
  signSession,
  verifySession,
  type KVLike,
  type TryStore,
} from "../cards/auth";

export const DUMP_HOST = "dump.traviszane.com";
export const DUMP_COOKIE = "tz_dump";
const TRIES = "dump-tries";
const PREFIX = "dump/looks/";
const MAX_LOOKS = 60;
const MAX_BODY = 400_000; // one look is ~288 KB
const LUT16_LEN = Math.ceil((33 * 33 * 33 * 3 * 2) / 3) * 4; // base64 of a 33³ uint16 LUT
const LOOK_ID = /^[A-Za-z0-9_-]{1,40}$/;

interface R2Obj {
  text(): Promise<string>;
}
export interface DumpBucket {
  get(key: string): Promise<R2Obj | null>;
  put(key: string, value: string, opts?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  delete(key: string): Promise<void>;
  list(opts: { prefix: string; limit?: number }): Promise<{ objects: { key: string }[] }>;
}
export interface DumpEnv {
  CARDS_BUCKET?: DumpBucket;
  CARDS_KV?: KVLike;
  DUMP_PASSWORD?: string;
  /** Signing key for the cookie; shared with the cards, separated by scope (see auth.ts). */
  CARDS_COOKIE_SECRET?: string;
}

/** Nitro (cloudflare-module preset) keeps the Worker env on globalThis.__env__ and copies string vars to process.env. */
function dumpEnv(request: Request, env: unknown): DumpEnv {
  const fromReq = (request as unknown as { runtime?: { cloudflare?: { env?: DumpEnv } } }).runtime
    ?.cloudflare?.env;
  const e: DumpEnv = {
    ...((globalThis as { __env__?: DumpEnv }).__env__ ?? {}),
    ...(fromReq ?? {}),
    ...((env as DumpEnv) ?? {}),
  };
  const pe = typeof process !== "undefined" ? process.env : {};
  e.DUMP_PASSWORD ||= pe.DUMP_PASSWORD;
  e.CARDS_COOKIE_SECRET ||= pe.CARDS_COOKIE_SECRET;
  return e;
}

const memStore = memoryTryStore();
const tryStore = (e: DumpEnv): TryStore => (e.CARDS_KV ? kvTryStore(e.CARDS_KV) : memStore);

/** dump.traviszane.com, or dump.localhost:<port> when testing locally. */
export const isDumpHost = (host: string) => host.startsWith("dump.");

/** The app works on photos in the browser only: it may talk to this host and nothing else. */
const csp = (nonce: string) =>
  [
    "default-src 'none'",
    `script-src 'nonce-${nonce}'`,
    "worker-src blob:",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "connect-src 'self'",
    "manifest-src 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "base-uri 'none'",
    "object-src 'none'",
  ].join("; ");

function secure(res: Response, nonce?: string): Response {
  const out = new Response(res.body, res);
  const h = out.headers;
  h.set("X-Robots-Tag", "noindex, nofollow");
  h.set("Cache-Control", "private, no-store");
  h.set("Referrer-Policy", "same-origin");
  h.set("X-Content-Type-Options", "nosniff");
  h.set(
    "Content-Security-Policy",
    nonce ? csp(nonce) : "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
  );
  h.set("X-Frame-Options", "DENY");
  h.set("Strict-Transport-Security", "max-age=31536000");
  h.set("Cross-Origin-Opener-Policy", "same-origin");
  h.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  );
  return out;
}

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  secure(
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json; charset=utf-8", ...extra },
    }),
  );

function page(request: Request, body: string): Response {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  const html = body.replace(/<script(?=[\s>])/g, `<script nonce="${nonce}"`);
  return secure(
    new Response(request.method === "HEAD" ? null : html, {
      headers: { "Content-Type": "text/html; charset=utf-8" },
    }),
    nonce,
  );
}

/** A short tag of the password, signed into the cookie: changing the password signs every device out. */
async function scope(password: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`dump:${password}`));
  return "dump-" + [...new Uint8Array(d).slice(0, 8)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function signedIn(request: Request, e: DumpEnv): Promise<boolean> {
  if (!e.DUMP_PASSWORD || !e.CARDS_COOKIE_SECRET) return false;
  const value = readCookie(request.headers.get("Cookie"), DUMP_COOKIE);
  return verifySession(value, e.CARDS_COOKIE_SECRET, Date.now(), await scope(e.DUMP_PASSWORD));
}

/** Writes must come from this host's own page (SameSite=Lax already keeps the cookie off cross-site posts). */
function sameOrigin(request: Request, url: URL): boolean {
  const origin = request.headers.get("Origin");
  return !origin || origin === url.origin;
}

async function readJson(request: Request): Promise<unknown> {
  const len = Number(request.headers.get("Content-Length") ?? "0");
  if (len > MAX_BODY) throw new Error("too big");
  const body = await request.text();
  if (body.length > MAX_BODY) throw new Error("too big");
  return JSON.parse(body);
}

async function login(request: Request, url: URL, e: DumpEnv): Promise<Response> {
  if (!sameOrigin(request, url)) return json({ error: "forbidden" }, 403);
  if (!e.DUMP_PASSWORD || !e.CARDS_COOKIE_SECRET) {
    console.warn("dump: DUMP_PASSWORD or CARDS_COOKIE_SECRET is not set");
    return json({ error: "setup" }, 503);
  }
  let password = "";
  try {
    const body = (await readJson(request)) as { password?: unknown };
    password = String(body?.password ?? "").slice(0, 200);
  } catch {
    return json({ error: "bad" }, 400);
  }
  const ip = request.headers.get("CF-Connecting-IP") ?? "local";
  const store = tryStore(e);
  const wait = await lockedFor(store, ip, Date.now(), TRIES);
  if (wait > 0) return json({ error: "locked", minutes: Math.ceil(wait / 60000) }, 429);
  if (!(await passwordMatches(password, e.DUMP_PASSWORD))) {
    const locked = await recordWrongTry(store, ip, Date.now(), TRIES);
    return locked > 0
      ? json({ error: "locked", minutes: Math.ceil(locked / 60000) }, 429)
      : json({ error: "wrong" }, 401);
  }
  await clearTries(store, ip, TRIES);
  const value = await signSession(e.CARDS_COOKIE_SECRET, Date.now(), await scope(e.DUMP_PASSWORD));
  return json({ signedIn: true }, 200, { "Set-Cookie": sessionCookie(value, DUMP_COOKIE) });
}

/** Checks a look before it is stored: the app's own format, nothing else. */
export function validLook(v: unknown, id: string): string | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return "not an object";
  const o = v as Record<string, unknown>;
  const allowed = new Set([
    "kind", "v", "id", "name", "strength", "vignette", "grain", "deltaE", "created", "lut16",
  ]);
  for (const k of Object.keys(o)) if (!allowed.has(k)) return `unknown field ${k}`;
  if (o.id !== id) return "id mismatch";
  if (typeof o.name !== "string" || o.name.length > 60) return "bad name";
  if (typeof o.lut16 !== "string" || o.lut16.length !== LUT16_LEN || !/^[A-Za-z0-9+/]+={0,2}$/.test(o.lut16))
    return "bad lut";
  const isNum = (x: unknown) => typeof x === "number" && Number.isFinite(x);
  if (!isNum(o.strength)) return "bad strength";
  if (o.deltaE != null && !isNum(o.deltaE)) return "bad deltaE";
  if (o.created != null && !isNum(o.created)) return "bad created";
  for (const [k, a, b] of [
    ["vignette", "strength", "radius"],
    ["grain", "strength", "size"],
  ] as const) {
    const x = o[k];
    if (x == null) continue;
    if (typeof x !== "object" || Array.isArray(x)) return `bad ${k}`;
    const r = x as Record<string, unknown>;
    if (Object.keys(r).some((kk) => kk !== a && kk !== b) || !isNum(r[a]) || !isNum(r[b]))
      return `bad ${k}`;
  }
  return null;
}

async function looks(
  request: Request,
  url: URL,
  e: DumpEnv,
  id: string | undefined,
): Promise<Response> {
  if (!(await signedIn(request, e))) return json({ error: "signed out" }, 401);
  const bucket = e.CARDS_BUCKET;
  if (!bucket) return json({ error: "setup" }, 503);
  const m = request.method;
  if (id === undefined) {
    if (m !== "GET") return json({ error: "method" }, 405);
    const listed = await bucket.list({ prefix: PREFIX, limit: 1000 });
    const ids = listed.objects
      .map((o) => o.key.slice(PREFIX.length).replace(/\.json$/, ""))
      .filter((x) => LOOK_ID.test(x));
    return json({ looks: ids });
  }
  if (!LOOK_ID.test(id)) return json({ error: "bad id" }, 400);
  const key = `${PREFIX}${id}.json`;
  if (m === "GET") {
    const obj = await bucket.get(key);
    return obj
      ? secure(new Response(await obj.text(), { headers: { "Content-Type": "application/json; charset=utf-8" } }))
      : json({ error: "not found" }, 404);
  }
  if (!sameOrigin(request, url)) return json({ error: "forbidden" }, 403);
  if (m === "DELETE") {
    await bucket.delete(key);
    return json({ ok: true });
  }
  if (m === "PUT") {
    let body: unknown;
    try {
      body = await readJson(request);
    } catch {
      return json({ error: "bad body" }, 400);
    }
    const why = validLook(body, id);
    if (why) return json({ error: why }, 400);
    if (!(await bucket.get(key))) {
      const listed = await bucket.list({ prefix: PREFIX, limit: MAX_LOOKS + 1 });
      if (listed.objects.length >= MAX_LOOKS) return json({ error: "too many looks" }, 409);
    }
    await bucket.put(key, JSON.stringify(body), {
      httpMetadata: { contentType: "application/json" },
    });
    return json({ ok: true });
  }
  return json({ error: "method" }, 405);
}

/** Handle a dump-host request; returns null for requests that aren't ours. */
export async function handleDump(
  request: Request,
  env: unknown,
  appHtml: string,
): Promise<Response | null> {
  const url = new URL(request.url);
  if (!isDumpHost(url.hostname)) return null;
  const path = url.pathname;
  const e = dumpEnv(request, env);
  const m = request.method;

  if (path === "/" || path === "/index.html") {
    if (m !== "GET" && m !== "HEAD") return json({ error: "method" }, 405);
    return page(request, appHtml);
  }
  if (path === "/me/status" && m === "GET") return json({ signedIn: await signedIn(request, e) });
  if (path === "/me/login" && m === "POST") return login(request, url, e);
  if (path === "/me/logout" && m === "POST") {
    if (!sameOrigin(request, url)) return json({ error: "forbidden" }, 403);
    return json({ signedIn: false }, 200, { "Set-Cookie": clearedCookie(DUMP_COOKIE) });
  }
  if (path === "/me/looks") return looks(request, url, e, undefined);
  const one = /^\/me\/looks\/([^/]+)$/.exec(path);
  if (one) return looks(request, url, e, one[1]!);
  return secure(
    new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } }),
  );
}
