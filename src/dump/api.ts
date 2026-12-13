// Dump Studio at dump.traviszane.com. Runs in src/server.ts BEFORE TanStack. On the dump host it
// answers every request itself (the main site's React app never renders there):
//
//   /                      the app (one self-contained page, src/dump/app.html). Public.
//   GET  /me/status        {"signedIn": bool}                       (owner admin, at /#admin)
//   POST /me/login         {"password"} → signed cookie `tz_dump`
//   POST /me/logout        clears the cookie
//   GET  /library          {"looks": [{id, name, by, created}]}      public, edge-cached ~5 min
//   GET  /library/<id>     one approved look (JSON)                   public, edge-cached a day
//   POST /library          {"look", "by"} → waits for approval        public, same-origin, 5/IP/day
//   DELETE /library/<id>   take a published look down                 (signed in)
//   GET  /me/pending       {"looks": [{id, name, by, created}]}      (signed in)
//   GET  /me/pending/<id>  one waiting look                           (signed in)
//   POST /me/pending/<id>  approve: publish it                        (signed in)
//   DELETE /me/pending/<id> reject                                    (signed in)
//
// Photos never reach the server: the app edits them in the browser, and the page's security
// policy only lets it talk to this host. Only looks (color LUTs) are stored, in the R2 bucket:
// dump/library/pending/<id>.json (waiting, at most 40), dump/library/looks/<id>.json (published)
// and dump/library/index.json (the public list). DUMP_PASSWORD guards only the owner's admin.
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
const SUBMITS = "dump-submits";
const LIB = "dump/library/";
const INDEX_KEY = `${LIB}index.json`;
const PENDING = `${LIB}pending/`;
const PUBLISHED = `${LIB}looks/`;
const MAX_PENDING = 40;
const MAX_PER_DAY = 5;
const INDEX_TTL = 5 * 60; // seconds the edge keeps the public list
const LOOK_TTL = 24 * 60 * 60; // and each published look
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
    "media-src blob:", // videos the visitor picks, read from their own device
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

// ---------- public library ----------
export interface LibEntry {
  id: string;
  name: string;
  by: string;
  created: number;
}
interface Pending {
  entry: LibEntry;
  look: Record<string, unknown>;
}

/** Names and credits: trimmed, no control or direction-flipping characters. */
const hidden = (c: number) =>
  c < 0x20 || (c >= 0x7f && c <= 0x9f) || (c >= 0x200b && c <= 0x200f) ||
  (c >= 0x2028 && c <= 0x202e) || (c >= 0x2066 && c <= 0x2069) || c === 0xfeff;
export function cleanText(v: unknown, max: number): string {
  return String(v ?? "")
    .split("").filter((ch) => !hidden(ch.charCodeAt(0))).join("")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max)
    .trim();
}
const newId = () => crypto.randomUUID().replace(/-/g, "").slice(0, 20);

/** Public reads go through the Worker's edge cache, like readR2 in src/cards/worker.ts. */
const edgeCache = () => (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
const edgeKey = (key: string) => new Request(`https://${DUMP_HOST}/__r2-cache/${key}`);
async function readCached(bucket: DumpBucket, key: string, ttl: number): Promise<string | null> {
  const cache = edgeCache();
  const hit = cache ? await cache.match(edgeKey(key)).catch(() => undefined) : undefined;
  if (hit) return hit.text();
  const obj = await bucket.get(key);
  if (!obj) return null;
  const text = await obj.text();
  if (cache) {
    const res = new Response(text, { headers: { "Cache-Control": `public, max-age=${ttl}` } });
    await cache.put(edgeKey(key), res).catch(() => {});
  }
  return text;
}
const forget = async (key: string) => {
  await edgeCache()?.delete(edgeKey(key)).catch(() => false);
};

async function readIndex(bucket: DumpBucket): Promise<LibEntry[]> {
  const obj = await bucket.get(INDEX_KEY);
  if (!obj) return [];
  try {
    const v = JSON.parse(await obj.text()) as { looks?: LibEntry[] };
    return Array.isArray(v.looks) ? v.looks : [];
  } catch {
    return [];
  }
}
async function writeIndex(bucket: DumpBucket, looks: LibEntry[]) {
  await bucket.put(INDEX_KEY, JSON.stringify({ looks }), {
    httpMetadata: { contentType: "application/json" },
  });
  await forget(INDEX_KEY);
}

const jsonText = (text: string) =>
  secure(new Response(text, { headers: { "Content-Type": "application/json; charset=utf-8" } }));

/** Submissions must come from this page itself, not a form or script on another site. */
function fromThisPage(request: Request, url: URL): boolean {
  const site = request.headers.get("Sec-Fetch-Site");
  if (site && site !== "same-origin") return false;
  return request.headers.get("Origin") === url.origin;
}

const memSubmits = new Map<string, number>();
/** Counts today's submissions from one IP; true while it's under the limit. */
async function underDailyLimit(e: DumpEnv, ip: string): Promise<boolean> {
  const key = `${SUBMITS}:${new Date().toISOString().slice(0, 10)}:${ip}`;
  const kv = e.CARDS_KV;
  const n = kv ? Number((await kv.get(key, "json")) ?? 0) : (memSubmits.get(key) ?? 0);
  if (n >= MAX_PER_DAY) return false;
  if (kv) await kv.put(key, String(n + 1), { expirationTtl: 2 * 24 * 60 * 60 });
  else memSubmits.set(key, n + 1);
  return true;
}

async function submit(request: Request, url: URL, e: DumpEnv, bucket: DumpBucket): Promise<Response> {
  if (!fromThisPage(request, url)) return json({ error: "forbidden" }, 403);
  let body: { look?: unknown; by?: unknown };
  try {
    body = (await readJson(request)) as typeof body;
  } catch {
    return json({ error: "bad body" }, 400);
  }
  if (!body || typeof body !== "object" || !body.look || typeof body.look !== "object" || Array.isArray(body.look))
    return json({ error: "not an object" }, 400);
  const id = newId();
  const raw = body.look as Record<string, unknown>;
  const look = { ...raw, id, name: cleanText(raw.name, 60) || "Untitled look" };
  const why = validLook(look, id);
  if (why) return json({ error: why }, 400);
  const waiting = await bucket.list({ prefix: PENDING, limit: MAX_PENDING + 1 });
  if (waiting.objects.length >= MAX_PENDING) return json({ error: "queue full" }, 503);
  const ip = request.headers.get("CF-Connecting-IP") ?? "local";
  if (!(await underDailyLimit(e, ip))) return json({ error: "too many today" }, 429);
  const entry: LibEntry = { id, name: look.name, by: cleanText(body.by, 40), created: Date.now() };
  const rec: Pending = { entry, look };
  await bucket.put(`${PENDING}${id}.json`, JSON.stringify(rec), {
    httpMetadata: { contentType: "application/json" },
  });
  return json({ ok: true, pending: true }, 202);
}

async function library(request: Request, url: URL, e: DumpEnv): Promise<Response> {
  const bucket = e.CARDS_BUCKET;
  if (!bucket) return json({ error: "setup" }, 503);
  if (request.method === "GET") return jsonText((await readCached(bucket, INDEX_KEY, INDEX_TTL)) ?? '{"looks":[]}');
  if (request.method === "POST") return submit(request, url, e, bucket);
  return json({ error: "method" }, 405);
}

async function libraryLook(request: Request, url: URL, e: DumpEnv, id: string): Promise<Response> {
  const bucket = e.CARDS_BUCKET;
  if (!bucket) return json({ error: "setup" }, 503);
  if (!LOOK_ID.test(id)) return json({ error: "bad id" }, 400);
  const key = `${PUBLISHED}${id}.json`;
  if (request.method === "GET") {
    const text = await readCached(bucket, key, LOOK_TTL);
    return text ? jsonText(text) : json({ error: "not found" }, 404);
  }
  if (request.method === "DELETE") {
    if (!(await signedIn(request, e))) return json({ error: "signed out" }, 401);
    if (!sameOrigin(request, url)) return json({ error: "forbidden" }, 403);
    await bucket.delete(key);
    await forget(key);
    await writeIndex(bucket, (await readIndex(bucket)).filter((x) => x.id !== id));
    return json({ ok: true });
  }
  return json({ error: "method" }, 405);
}

async function readPending(bucket: DumpBucket, id: string): Promise<Pending | null> {
  const obj = await bucket.get(`${PENDING}${id}.json`);
  if (!obj) return null;
  try {
    return JSON.parse(await obj.text()) as Pending;
  } catch {
    return null;
  }
}

/** The owner's review queue. */
async function pending(request: Request, url: URL, e: DumpEnv, id: string | undefined): Promise<Response> {
  if (!(await signedIn(request, e))) return json({ error: "signed out" }, 401);
  const bucket = e.CARDS_BUCKET;
  if (!bucket) return json({ error: "setup" }, 503);
  const m = request.method;
  if (id === undefined) {
    if (m !== "GET") return json({ error: "method" }, 405);
    const listed = await bucket.list({ prefix: PENDING, limit: 1000 });
    const ids = listed.objects
      .map((o) => o.key.slice(PENDING.length).replace(/\.json$/, ""))
      .filter((x) => LOOK_ID.test(x));
    const recs = await Promise.all(ids.map((x) => readPending(bucket, x)));
    const looks = recs.filter((r): r is Pending => !!r).map((r) => r.entry);
    looks.sort((a, b) => a.created - b.created);
    return json({ looks });
  }
  if (!LOOK_ID.test(id)) return json({ error: "bad id" }, 400);
  const key = `${PENDING}${id}.json`;
  if (m === "GET") {
    const rec = await readPending(bucket, id);
    return rec ? json(rec.look) : json({ error: "not found" }, 404);
  }
  if (!sameOrigin(request, url)) return json({ error: "forbidden" }, 403);
  if (m === "DELETE") {
    await bucket.delete(key);
    return json({ ok: true });
  }
  if (m === "POST") {
    const rec = await readPending(bucket, id);
    if (!rec) return json({ error: "not found" }, 404);
    const pub = `${PUBLISHED}${id}.json`;
    await bucket.put(pub, JSON.stringify(rec.look), { httpMetadata: { contentType: "application/json" } });
    await forget(pub);
    const index = (await readIndex(bucket)).filter((x) => x.id !== id);
    index.push(rec.entry);
    await writeIndex(bucket, index);
    await bucket.delete(key);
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
  if (path === "/library") return library(request, url, e);
  const pub = /^\/library\/([^/]+)$/.exec(path);
  if (pub) return libraryLook(request, url, e, pub[1]!);
  if (path === "/me/pending") return pending(request, url, e, undefined);
  const wait = /^\/me\/pending\/([^/]+)$/.exec(path);
  if (wait) return pending(request, url, e, wait[1]!);
  return secure(
    new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } }),
  );
}
