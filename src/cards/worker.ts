// Holiday cards at cards.traviszane.com. Runs in src/server.ts BEFORE TanStack. On the cards host
// it answers every request itself (the main site's React app never renders there):
//
//   /og/<year>.png          public social image (R2 og/<year>.png): the only public card asset
//   POST /login             password → signed cookie → redirect to ?next
//   /logout                 clears the cookie
//   /                       hub (gated)
//   /<zine year>            zine viewer + print & fold (gated)
//   /<site year>/…          static site from R2 cards/<year>/site/…, SPA fallback (gated)
//   /files/<year>/<key>     gated file from R2 cards/<year>/<key> (pages, thumbs, manifest, print PDFs)
//
// Not logged in: page loads get the gate page (200, with og tags); everything else gets 401.
// On the main site, /cards and /cards/* redirect to the cards host (wrangler.jsonc keeps
// assets.run_worker_first for them).
import { CARDS_HOST, cardByYear, listedCards, type Card, type ZineManifest } from "./cards";
import { renderCardPage, renderGatePage, renderHubPage, TEMPLATES, templateSamplePath, templateZipName, templateZipPath, yearNavBlock } from "./pages";
import {
  clearTries,
  clearedCookie,
  kvTryStore,
  lockedFor,
  memoryTryStore,
  passwordMatches,
  readCookie,
  recordWrongTry,
  safeNext,
  sessionCookie,
  signSession,
  verifySession,
  type KVLike,
  type TryStore,
} from "./auth";

interface R2Object {
  body: ReadableStream;
  httpEtag: string;
  size: number;
  range?: { offset?: number; length?: number };
  httpMetadata?: { contentType?: string };
  json<T>(): Promise<T>;
}
export type ByteRange = { offset: number; length?: number } | { suffix: number };
interface R2BucketLike {
  get(key: string, options?: { range?: ByteRange }): Promise<R2Object | null>;
}
interface CardsEnv {
  CARDS_BUCKET?: R2BucketLike;
  CARDS_KV?: KVLike;
  CARDS_PASSWORD?: string;
  CARDS_COOKIE_SECRET?: string;
  /** wrangler.jsonc version_metadata: the deployed Worker version, part of every edge-cache key. */
  CF_VERSION_METADATA?: { id?: string };
}

/** Nitro (cloudflare-module preset) keeps the Worker env on globalThis.__env__ and copies string vars to process.env. */
function cardsEnv(request: Request, env: unknown): CardsEnv {
  const fromReq = (request as unknown as { runtime?: { cloudflare?: { env?: CardsEnv } } }).runtime
    ?.cloudflare?.env;
  const e: CardsEnv = {
    ...((globalThis as { __env__?: CardsEnv }).__env__ ?? {}),
    ...(fromReq ?? {}),
    ...((env as CardsEnv) ?? {}),
  };
  const pe = typeof process !== "undefined" ? process.env : {};
  e.CARDS_PASSWORD ||= pe.CARDS_PASSWORD;
  e.CARDS_COOKIE_SECRET ||= pe.CARDS_COOKIE_SECRET;
  return e;
}

const memStore = memoryTryStore();
const tryStore = (e: CardsEnv): TryStore => (e.CARDS_KV ? kvTryStore(e.CARDS_KV) : memStore);

/** cards.traviszane.com, or cards.localhost:<port> when testing locally. */
export const isCardsHost = (host: string) => host.startsWith("cards.");
function cardsOrigin(url: URL): string {
  if (
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname.endsWith(".localhost")
  )
    return `${url.protocol}//cards.localhost${url.port ? `:${url.port}` : ""}`;
  return `https://${CARDS_HOST}`;
}

const TYPES: Record<string, string> = {
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  mjs: "text/javascript; charset=utf-8",
  json: "application/json; charset=utf-8",
  txt: "text/plain; charset=utf-8",
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  ico: "image/x-icon",
  pdf: "application/pdf",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  ogg: "audio/ogg",
  wav: "audio/wav",
  mp4: "video/mp4",
  webm: "video/webm",
  woff: "font/woff",
  woff2: "font/woff2",
  ttf: "font/ttf",
  wasm: "application/wasm",
  zip: "application/zip",
  glb: "model/gltf-binary",
  gltf: "model/gltf+json",
  webmanifest: "application/manifest+json",
  map: "application/json",
};
const extOf = (p: string) => /\.([a-z0-9]+)$/i.exec(p)?.[1]?.toLowerCase() ?? "";
const typeOf = (p: string) => TYPES[extOf(p)] ?? "application/octet-stream";
/** Safe R2 sub-key: no "..", no leading slash, plain characters only. */
const safeKey = (k: string) =>
  /^[A-Za-z0-9][A-Za-z0-9._\-/]*$/.test(k) && !k.split("/").includes("..");

/**
 * Content Security Policy for every cards response. Pages may only run scripts from this host
 * (plus our own inline script, by nonce), load fonts from Google Fonts, and send forms only here;
 * nothing can frame them (no clickjacking of the password form). Site cards (e.g. 2026) must
 * work within this: no inline scripts, no outside scripts or images.
 */
const csp = (nonce?: string) =>
  [
    "default-src 'self'",
    `script-src 'self'${nonce ? ` 'nonce-${nonce}'` : ""}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "media-src 'self' blob:",
    "connect-src 'self'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "base-uri 'none'",
    "object-src 'none'",
  ].join("; ");

function withPrivacy(res: Response, cache = "private, no-store", nonce?: string): Response {
  const out = new Response(res.body, res);
  const h = out.headers;
  h.set("X-Robots-Tag", "noindex, nofollow");
  h.set("Cache-Control", cache);
  h.set("Referrer-Policy", "same-origin");
  h.set("X-Content-Type-Options", "nosniff");
  h.set("Content-Security-Policy", csp(nonce));
  h.set("X-Frame-Options", "DENY");
  h.set("Strict-Transport-Security", "max-age=31536000");
  h.set("Cross-Origin-Opener-Policy", "same-origin");
  h.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  );
  return out;
}
const text = (body: string, status: number, extra: Record<string, string> = {}) =>
  withPrivacy(
    new Response(body, {
      status,
      headers: { "Content-Type": "text/plain; charset=utf-8", ...extra },
    }),
  );
const redirect = (to: string, extra: Record<string, string> = {}, status = 303) =>
  withPrivacy(new Response(null, { status, headers: { Location: to, ...extra } }));
/** Our own pages: each inline <script> gets a fresh nonce so the CSP allows it and nothing else. */
function html(request: Request, body: string, status = 200) {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  const page = body.replace(/<script(?=[\s>])/g, `<script nonce="${nonce}"`);
  return withPrivacy(
    new Response(request.method === "HEAD" ? null : page, {
      status,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    }),
    "private, no-store",
    nonce,
  );
}

/** Is this a page load (show the gate) rather than a file/fetch (401)? */
function wantsPage(request: Request, path: string): boolean {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  if (path.startsWith("/files/")) return false;
  const ext = extOf(path);
  if (ext && ext !== "html") return false;
  const accept = request.headers.get("Accept") ?? "";
  return accept === "" || accept.includes("text/html") || accept.includes("*/*");
}

function gate(
  request: Request,
  url: URL,
  opts: {
    status?: number;
    error?: "wrong" | "locked" | "setup";
    lockedMinutes?: number;
    next?: string;
  } = {},
) {
  const next = safeNext(opts.next ?? url.pathname + url.search);
  const year = /^\/(\d{4})(?:\/|$)/.exec(next)?.[1];
  return html(
    request,
    renderGatePage({
      origin: url.origin,
      path: url.pathname,
      next,
      card: year ? cardByYear(year) : undefined,
      ogCard: listedCards[0],
      error: opts.error,
      lockedMinutes: opts.lockedMinutes,
    }),
    opts.status ?? 200,
  );
}

/**
 * Edge cache in front of R2, so the bucket is read at most once per file, per Cloudflare
 * location, every EDGE_TTL. Keeps R2 reads far inside the free tier even under heavy traffic.
 * Entries live under an internal URL that only this code looks up, and only after the
 * password check (the public social image aside), so caching never exposes a gated file.
 */
const EDGE_TTL = 6 * 60 * 60;
/**
 * Site cards (like 2026) keep getting edits, so their files stay in the edge cache for a
 * minute only: a new upload shows within about a minute. Each file is still read from R2 at
 * most once a minute per location, which stays far inside the free tier for a card's traffic.
 */
const SITE_EDGE_TTL = 60;
const edgeCache = () => (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
/**
 * The key carries the deployed Worker version, so `bun run card-deploy` starts a fresh cache:
 * anything uploaded before a deploy (hub thumbnail, zine pages, manifest) shows right after it.
 */
let cacheGen = "";
const edgeKey = (key: string) =>
  new Request(`https://${CARDS_HOST}/__r2-cache/${cacheGen ? `${cacheGen}/` : ""}${key}`);

async function readR2(
  bucket: R2BucketLike | undefined,
  key: string,
  ttl: number = EDGE_TTL,
  variant = "",
): Promise<Response | null> {
  const cache = edgeCache();
  const ck = edgeKey(key + variant);
  const hit = cache ? await cache.match(ck).catch(() => undefined) : undefined;
  if (hit) return hit;
  if (!bucket) return null;
  const obj = await bucket.get(key);
  if (!obj) return null;
  const res = new Response(obj.body, {
    headers: {
      "Content-Type": obj.httpMetadata?.contentType || typeOf(key),
      "Content-Length": String(obj.size),
      ...(obj.httpEtag ? { ETag: obj.httpEtag } : {}),
      "Cache-Control": `public, max-age=${ttl}`,
    },
  });
  if (!cache) return res;
  await cache.put(ck, res.clone()).catch(() => {});
  return res;
}

/**
 * One "bytes=a-b", "bytes=a-" or "bytes=-n" range, as R2 takes it; null means serve the whole file.
 * Safari (iPhone, iPad, Mac) only plays a video when the server answers these with 206.
 */
export function parseRange(header: string | null): ByteRange | null {
  const m = /^bytes=(\d{0,15})-(\d{0,15})$/.exec(header?.trim() ?? "");
  if (!m || (m[1] === "" && m[2] === "")) return null;
  if (m[1] === "") return Number(m[2]) > 0 ? { suffix: Number(m[2]) } : null;
  const offset = Number(m[1]);
  if (m[2] === "") return { offset };
  const end = Number(m[2]);
  return end >= offset ? { offset, length: end - offset + 1 } : null;
}

/** A 206 for a Range request, read straight from R2 (the edge cache keeps whole files only). */
async function serveRange(
  bucket: R2BucketLike,
  key: string,
  range: ByteRange,
  cache: string,
  extra: Record<string, string>,
): Promise<Response | null | undefined> {
  let obj: R2Object | null;
  try {
    obj = await bucket.get(key, { range });
  } catch {
    return undefined; // range R2 can't satisfy: answer with the whole file instead
  }
  if (!obj) return null;
  const size = obj.size;
  let offset = obj.range?.offset ?? ("suffix" in range ? size - range.suffix : range.offset);
  offset = Math.max(0, offset);
  if (offset >= size) {
    return withPrivacy(
      new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } }),
      cache,
    );
  }
  const wanted = obj.range?.length ?? ("suffix" in range ? range.suffix : (range.length ?? size));
  const length = Math.min(wanted, size - offset);
  const headers: Record<string, string> = {
    "Content-Type": obj.httpMetadata?.contentType || typeOf(key),
    "Content-Length": String(length),
    "Content-Range": `bytes ${offset}-${offset + length - 1}/${size}`,
    "Accept-Ranges": "bytes",
    ...(obj.httpEtag ? { ETag: obj.httpEtag } : {}),
    ...extra,
  };
  return withPrivacy(new Response(obj.body, { status: 206, headers }), cache);
}

async function serveR2(
  request: Request,
  bucket: R2BucketLike | undefined,
  key: string,
  cache: string,
  extra: Record<string, string> = {},
  ttl: number = EDGE_TTL,
  variant = "",
) {
  const range = request.method === "GET" ? parseRange(request.headers.get("Range")) : null;
  if (range && bucket) {
    const partial = await serveRange(bucket, key, range, cache, extra);
    if (partial !== undefined) return partial;
  }
  const src = await readR2(bucket, key, ttl, variant);
  if (!src) return null;
  const etag = src.headers.get("ETag");
  if (etag && request.headers.get("If-None-Match") === etag) {
    return withPrivacy(new Response(null, { status: 304, headers: { ETag: etag } }), cache);
  }
  const headers: Record<string, string> = {
    "Content-Type": src.headers.get("Content-Type") || typeOf(key),
    ...(src.headers.get("Content-Length")
      ? { "Content-Length": src.headers.get("Content-Length")! }
      : {}),
    ...(etag ? { ETag: etag } : {}),
    "Accept-Ranges": "bytes",
    ...extra,
  };
  return withPrivacy(new Response(request.method === "HEAD" ? null : src.body, { headers }), cache);
}

async function login(request: Request, url: URL, e: CardsEnv): Promise<Response> {
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return text("Forbidden", 403);
  let password = "";
  let next = "/";
  try {
    const form = await request.formData();
    password = String(form.get("password") ?? "").slice(0, 200);
    next = safeNext(String(form.get("next") ?? ""));
  } catch {
    return gate(request, url, { status: 400, next });
  }
  if (!e.CARDS_PASSWORD || !e.CARDS_COOKIE_SECRET) {
    console.warn("cards: CARDS_PASSWORD or CARDS_COOKIE_SECRET is not set");
    return gate(request, url, { status: 503, error: "setup", next });
  }
  const ip = request.headers.get("CF-Connecting-IP") ?? "local";
  const store = tryStore(e);
  const wait = await lockedFor(store, ip);
  if (wait > 0)
    return gate(request, url, {
      status: 429,
      error: "locked",
      lockedMinutes: Math.ceil(wait / 60000),
      next,
    });

  if (!(await passwordMatches(password, e.CARDS_PASSWORD))) {
    const locked = await recordWrongTry(store, ip);
    return locked > 0
      ? gate(request, url, {
          status: 429,
          error: "locked",
          lockedMinutes: Math.ceil(locked / 60000),
          next,
        })
      : gate(request, url, { status: 401, error: "wrong", next });
  }
  await clearTries(store, ip);
  return redirect(next, { "Set-Cookie": sessionCookie(await signSession(e.CARDS_COOKIE_SECRET)) });
}

/** Handle a cards request; returns null for requests that aren't ours. */
export async function handleCards(request: Request, env: unknown): Promise<Response | null> {
  const url = new URL(request.url);
  const path = url.pathname;

  // Main site: old /cards links move to the cards host.
  if (!isCardsHost(url.hostname)) {
    if (path !== "/cards" && !path.startsWith("/cards/")) return null;
    return redirect(cardsOrigin(url) + (path.slice("/cards".length) || "/") + url.search, {}, 301);
  }

  const e = cardsEnv(request, env);
  cacheGen = encodeURIComponent(e.CF_VERSION_METADATA?.id ?? "");

  // Public social image: the only card asset served without the password.
  const og = /^\/og\/(\d{4})\.png$/.exec(path);
  if (og) {
    const res = cardByYear(og[1]!)
      ? await serveR2(request, e.CARDS_BUCKET, `og/${og[1]}.png`, "public, max-age=3600")
      : null;
    return res ?? text("Not found", 404);
  }

  // Public: the make-your-own template (sample content only), its live sample and its zip.
  if (path === "/template" || path.startsWith("/template/"))
    return serveTemplate(request, e, path.slice("/template".length).replace(/^\//, ""));

  if (path === "/login") return request.method === "POST" ? login(request, url, e) : redirect("/");
  if (path === "/logout") return redirect("/", { "Set-Cookie": clearedCookie() });

  const authed = await verifySession(
    readCookie(request.headers.get("Cookie")),
    e.CARDS_COOKIE_SECRET,
  );
  // The hub is public (which cards exist, and the About section); opening a card asks for the password.
  if (path === "/")
    return html(request, renderHubPage({ origin: url.origin, cards: listedCards, authed, v: e.CF_VERSION_METADATA?.id }));

  if (!authed) {
    if (wantsPage(request, path))
      return gate(request, url, {
        error: e.CARDS_PASSWORD && e.CARDS_COOKIE_SECRET ? undefined : "setup",
      });
    return text("Password required", 401, { "WWW-Authenticate": 'Cookie realm="cards"' });
  }

  // ── Logged in ──

  const file = /^\/files\/(\d{4})\/(.+)$/.exec(path);
  if (file) {
    const year = file[1]!;
    const key = file[2]!;
    const card = cardByYear(year);
    if (!card || !safeKey(key)) return text("Not found", 404);
    const pdf = /^print\/(en|es)\.pdf$/.exec(key);
    const extra: Record<string, string> = pdf
      ? {
          "Content-Disposition": `attachment; filename="Holiday-Card-${year}-${pdf[1]!.toUpperCase()}-${(card.print?.[pdf[1] as "en" | "es"] ?? "print").replace(/\s+/g, "-")}.pdf"`,
        }
      : {};
    // page images are requested with ?v=<build id>: safe to keep; everything else revalidates (ETag → 304)
    const cache =
      url.searchParams.has("v") && /^(pages|thumbs)\//.test(key)
        ? "private, max-age=31536000, immutable"
        : "private, no-cache";
    return (
      (await serveR2(request, e.CARDS_BUCKET, `cards/${year}/${key}`, cache, extra)) ??
      text("Not found", 404)
    );
  }

  const m = /^\/(\d{4})(\/.*)?$/.exec(path);
  const card: Card | undefined = m ? cardByYear(m[1]!) : undefined;
  if (!card) return notFound(request);
  if (card.type === "site") return serveSite(request, url, e, card, m![2] ?? "");
  if (m![2] && m![2] !== "/") return notFound(request);
  const src = await readR2(e.CARDS_BUCKET, `cards/${card.year}/manifest.json`);
  const manifest = src ? ((await src.json()) as ZineManifest) : undefined;
  if (!manifest) return text("This card hasn't been uploaded yet.", 503);
  return html(request, renderCardPage({ origin: url.origin, card, manifest }));
}

/**
 * The make-your-own templates, one per year in TEMPLATES (pages.ts): R2 template/<year>/site/… is
 * that year's sample card (placeholder names, lorem ipsum and placeholder photos, nothing private),
 * template/<year>/holiday-card-template-<year>.zip its download. Public, no password. Uploaded
 * with `YEAR=<year> bun run card-publish-template` (or the Publish workflow); shows after deploy.
 * The first addresses (/template/, /template/holiday-card-template.zip) redirect to the 2026 ones.
 */
async function serveTemplate(request: Request, e: CardsEnv, rest: string): Promise<Response> {
  let key: string;
  try {
    key = decodeURIComponent(rest);
  } catch {
    return text("Not found", 404);
  }
  const m = /^(\d{4})(?:\/(.*))?$/s.exec(key);
  if (!m) {
    // older links, from before each year had its own address
    if (key === "") return redirect(templateSamplePath(2026), {}, 301);
    if (key === "holiday-card-template.zip") return redirect(templateZipPath(2026), {}, 301);
    return text("Not found", 404);
  }
  const year = m[1]!;
  if (!TEMPLATES.some((t) => String(t.year) === year)) return text("Not found", 404);
  if (m[2] === undefined) return redirect(templateSamplePath(year), {}, 301);
  let file = m[2];
  if (file === "" || file.endsWith("/")) file += "index.html";
  if (!safeKey(file)) return text("Not found", 404);
  const zip = templateZipName(year);
  const res =
    file === zip
      ? await serveR2(request, e.CARDS_BUCKET, `template/${year}/${zip}`, "public, max-age=300", {
          "Content-Disposition": `attachment; filename="${zip}"`,
        })
      : await serveR2(request, e.CARDS_BUCKET, `template/${year}/site/${file}`, "public, max-age=300");
  return res ?? text("Not found", 404);
}

const notFound = (request: Request) =>
  wantsPage(request, new URL(request.url).pathname)
    ? redirect("/", {}, 302)
    : text("Not found", 404);

/** Short, stable tag for a string (FNV-1a), so an ETag changes when the year links do. */
const fnv = (str: string) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
};

/**
 * A site card's HTML gets the year links (newer ← / → older, from cards.json) just before its
 * footer, so adding next year's card updates this one without re-uploading it. The ETag carries
 * a tag of the links, so a browser holding last year's copy fetches it again after a deploy.
 */
function siteHtmlRequest(request: Request, tag: string): Request {
  const h = new Headers(request.headers);
  h.delete("Range");
  const inm = h.get("If-None-Match");
  if (inm && tag && inm.endsWith(`${tag}"`)) h.set("If-None-Match", `${inm.slice(0, -tag.length - 1)}"`);
  else h.delete("If-None-Match");
  return new Request(request.url, { method: request.method, headers: h });
}
async function withYearNav(res: Response, nav: string, tag: string): Promise<Response> {
  if (!nav) return res;
  const h = new Headers(res.headers);
  const etag = h.get("ETag");
  if (etag) h.set("ETag", etag.replace(/"$/, `${tag}"`));
  if (res.status !== 200 || !res.body) {
    h.delete("Content-Length");
    return new Response(null, { status: res.status, headers: h });
  }
  const page = await res.text();
  let at = page.search(/<footer[\s>]/i);
  if (at < 0) at = page.lastIndexOf("</body>");
  const out = at < 0 ? page + nav : `${page.slice(0, at)}${nav}\n${page.slice(at)}`;
  h.delete("Content-Length");
  return new Response(out, { status: 200, headers: h });
}

async function serveSite(
  request: Request,
  url: URL,
  e: CardsEnv,
  card: Card,
  rest: string,
): Promise<Response> {
  // /2026 → /2026/ so the site's relative URLs resolve under its folder.
  if (rest === "") return redirect(`/${card.year}/${url.search}`, {}, 302);
  let key: string;
  try {
    key = decodeURIComponent(rest.slice(1));
  } catch {
    return text("Not found", 404);
  }
  if (key === "" || key.endsWith("/")) key += "index.html";
  if (!safeKey(key)) return text("Not found", 404);
  const nav = yearNavBlock(card.year);
  const tag = nav ? `-yn${fnv(nav)}` : "";
  const htmlReq = nav ? siteHtmlRequest(request, tag) : request;
  // Files with a content hash in their name never change; everything else revalidates
  // (ETag → 304), so a returning visitor sees a new upload on the next load.
  const cacheFor = (k: string) =>
    /[.-][A-Za-z0-9_-]{8,}\.[a-z0-9]+$/.test(k) && !k.endsWith(".html")
      ? "private, max-age=31536000, immutable"
      : "private, no-cache";
  const base = `cards/${card.year}/site/`;
  // A new upload stamps a new ?v= on its CSS and JS. Keying the edge copy by it means a fresh
  // index.html never gets a stylesheet the edge still holds from the last upload.
  const v = url.searchParams.get("v");
  const variant = v && /^[A-Za-z0-9._-]{1,40}$/.test(v) ? `?v=${v}` : "";
  const isHtml = key.endsWith(".html");
  const direct = await serveR2(
    isHtml ? htmlReq : request,
    e.CARDS_BUCKET,
    base + key,
    cacheFor(key),
    {},
    SITE_EDGE_TTL,
    variant,
  );
  if (direct) return isHtml ? withYearNav(direct, nav, tag) : direct;
  // folder/index.html, then the SPA fallback for client-side routes (paths without a file extension)
  if (!extOf(key)) {
    const nested = await serveR2(
      htmlReq,
      e.CARDS_BUCKET,
      `${base}${key}/index.html`,
      "private, no-cache",
      {},
      SITE_EDGE_TTL,
    );
    if (nested) return withYearNav(nested, nav, tag);
    const spa = await serveR2(
      htmlReq,
      e.CARDS_BUCKET,
      `${base}index.html`,
      "private, no-cache",
      {},
      SITE_EDGE_TTL,
    );
    if (spa) return withYearNav(spa, nav, tag);
  }
  return text("Not found", 404);
}
