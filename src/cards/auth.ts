// Holiday cards: password check, signed cookie and guess limiting.
// Pure Web Crypto, so it runs in the Worker and in `bun test`.

export const COOKIE_NAME = "tz_cards";
export const COOKIE_MAX_AGE = 30 * 24 * 60 * 60; // 30 days, in seconds
export const MAX_TRIES = 5;
export const TRY_WINDOW_MS = 10 * 60 * 1000; // 5 wrong tries within 10 minutes…
export const LOCKOUT_MS = 10 * 60 * 1000; // …means waiting 10 minutes

const enc = new TextEncoder();

function b64url(buf: ArrayBuffer): string {
  let s = "";
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(secret: string, msg: string): Promise<ArrayBuffer> {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return crypto.subtle.sign("HMAC", key, enc.encode(msg));
}

/** Equal-length byte compare that does not stop at the first difference. */
function bytesEqual(a: ArrayBuffer, b: ArrayBuffer): boolean {
  const x = new Uint8Array(a);
  const y = new Uint8Array(b);
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i]! ^ y[i]!;
  return diff === 0;
}

/**
 * Constant-time password check: both sides are hashed to 32 bytes first, so neither the
 * length nor the first differing character of the real password leaks through timing.
 */
export async function passwordMatches(
  given: string,
  expected: string | undefined,
): Promise<boolean> {
  if (!expected) return false; // no secret set = nobody gets in
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(given)),
    crypto.subtle.digest("SHA-256", enc.encode(expected)),
  ]);
  return bytesEqual(a, b);
}

/**
 * Cookie value: "<expiry seconds>.<HMAC-SHA256(secret, '<scope>:v1:<expiry>')>". The scope keeps a
 * cards cookie from opening anything else signed with the same secret (Dump Studio uses "dump:…").
 */
export async function signSession(
  secret: string,
  nowMs = Date.now(),
  scope = "cards",
): Promise<string> {
  const exp = Math.floor(nowMs / 1000) + COOKIE_MAX_AGE;
  return `${exp}.${b64url(await hmac(secret, `${scope}:v1:${exp}`))}`;
}

export async function verifySession(
  value: string | undefined,
  secret: string | undefined,
  nowMs = Date.now(),
  scope = "cards",
): Promise<boolean> {
  if (!value || !secret) return false;
  const m = /^(\d{1,12})\.([A-Za-z0-9_-]{43})$/.exec(value);
  if (!m) return false;
  const exp = Number(m[1]);
  if (exp * 1000 <= nowMs) return false;
  const want = enc.encode(b64url(await hmac(secret, `${scope}:v1:${exp}`)));
  return bytesEqual(want.buffer as ArrayBuffer, enc.encode(m[2]!).buffer as ArrayBuffer);
}

export function readCookie(header: string | null, name = COOKIE_NAME): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return undefined;
}

export const sessionCookie = (value: string, name = COOKIE_NAME) =>
  `${name}=${value}; Path=/; Max-Age=${COOKIE_MAX_AGE}; HttpOnly; Secure; SameSite=Lax`;
export const clearedCookie = (name = COOKIE_NAME) =>
  `${name}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

/** Only same-host paths are allowed as the post-login destination (no open redirects). */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || /[\\\r\n]/.test(next)) return "/";
  if (next.startsWith("/login") || next.startsWith("/logout") || next.startsWith("/files/"))
    return "/";
  return next;
}

// ── Guess limiting ────────────────────────────────────────────────────────────
// Stored per IP in Workers KV (binding CARDS_KV, free tier). Only wrong guesses write.

export interface TryRecord {
  /** wrong tries in the current window */
  n: number;
  /** when the current window started (ms) */
  start: number;
  /** locked until (ms), 0 = not locked */
  until: number;
}

export interface TryStore {
  get(key: string): Promise<TryRecord | null>;
  put(key: string, rec: TryRecord, ttlSeconds: number): Promise<void>;
  delete(key: string): Promise<void>;
}

/** Minimal KV shape so this file needs no Cloudflare types. */
export interface KVLike {
  get(key: string, type: "json"): Promise<unknown>;
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
}

export function kvTryStore(kv: KVLike): TryStore {
  return {
    get: async (k) => (await kv.get(k, "json")) as TryRecord | null,
    put: (k, rec, ttl) => kv.put(k, JSON.stringify(rec), { expirationTtl: Math.max(60, ttl) }),
    delete: (k) => kv.delete(k),
  };
}

/** Fallback when no KV is bound (local dev): per-isolate memory. */
export function memoryTryStore(): TryStore {
  const m = new Map<string, TryRecord>();
  return {
    get: async (k) => m.get(k) ?? null,
    put: async (k, rec) => void m.set(k, rec),
    delete: async (k) => void m.delete(k),
  };
}

const tryKey = (ip: string, prefix = "cards-tries") => `${prefix}:${ip}`;

/** Milliseconds left on a lockout for this IP (0 = may try). */
export async function lockedFor(
  store: TryStore,
  ip: string,
  now = Date.now(),
  prefix?: string,
): Promise<number> {
  const rec = await store.get(tryKey(ip, prefix));
  return rec && rec.until > now ? rec.until - now : 0;
}

/** Record a wrong guess; returns ms of lockout now in force (0 = not locked yet). */
export async function recordWrongTry(
  store: TryStore,
  ip: string,
  now = Date.now(),
  prefix?: string,
): Promise<number> {
  const prev = await store.get(tryKey(ip, prefix));
  const fresh = !prev || now - prev.start > TRY_WINDOW_MS;
  const rec: TryRecord = fresh ? { n: 1, start: now, until: 0 } : { ...prev, n: prev.n + 1 };
  if (rec.n >= MAX_TRIES) rec.until = now + LOCKOUT_MS;
  const ttl = Math.ceil(((rec.until || rec.start + TRY_WINDOW_MS) - now) / 1000) + 60;
  await store.put(tryKey(ip, prefix), rec, ttl);
  return rec.until > now ? rec.until - now : 0;
}

export const clearTries = (store: TryStore, ip: string, prefix?: string) =>
  store.delete(tryKey(ip, prefix));
