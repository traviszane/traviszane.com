import { describe, expect, test } from "bun:test";
import { signSession, verifySession } from "../cards/auth";
import { handleDump, validLook, type DumpBucket } from "./api";

const APP = "<!DOCTYPE html><html><body><script>1</script><script id=\"w\" type=\"text/plain\">2</script></body></html>";
const BASE = "https://dump.traviszane.com";

function bucket() {
  const m = new Map<string, string>();
  const b: DumpBucket = {
    get: async (k) => (m.has(k) ? { text: async () => m.get(k)! } : null),
    put: async (k, v) => void m.set(k, v),
    delete: async (k) => void m.delete(k),
    list: async ({ prefix }) => ({ objects: [...m.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }),
  };
  return { m, b };
}

const lut16 = Buffer.alloc(33 * 33 * 33 * 3 * 2).toString("base64");
const look = (id: string) => ({
  kind: "dump-studio-look",
  v: 1,
  id,
  name: "Your VSCO look",
  strength: 1,
  vignette: { strength: 0.03, radius: 0.16 },
  grain: { strength: 0.0044, size: 0.3 },
  deltaE: 0.74,
  created: 1,
  lut16,
});

function env(b?: DumpBucket) {
  return { CARDS_BUCKET: b, DUMP_PASSWORD: "pickles", CARDS_COOKIE_SECRET: "s".repeat(48) };
}

const req = (path: string, init: RequestInit & { cookie?: string } = {}) => {
  const headers = new Headers(init.headers);
  if (init.cookie) headers.set("Cookie", init.cookie);
  return new Request(BASE + path, { ...init, headers });
};
const call = (r: Request, e: unknown) => handleDump(r, e, APP) as Promise<Response>;

async function signIn(e: unknown): Promise<string> {
  const r = await call(
    req("/me/login", { method: "POST", body: JSON.stringify({ password: "pickles" }), headers: { "CF-Connecting-IP": "1.1.1.1" } }),
    e,
  );
  expect(r.status).toBe(200);
  const sc = r.headers.get("Set-Cookie")!;
  expect(sc).toContain("tz_dump=");
  expect(sc).toContain("HttpOnly");
  return sc.split(";")[0]!;
}

describe("dump host", () => {
  test("ignores other hosts", async () => {
    expect(await handleDump(new Request("https://traviszane.com/"), env(), APP)).toBeNull();
    expect(await handleDump(new Request("https://cards.traviszane.com/"), env(), APP)).toBeNull();
  });

  test("serves the app with a nonce on every script and a strict policy", async () => {
    const r = await call(req("/"), env());
    expect(r.status).toBe(200);
    const body = await r.text();
    const nonce = /nonce="([^"]+)"/.exec(body)![1]!;
    expect(body.match(/<script nonce="/g)!.length).toBe(2);
    const csp = r.headers.get("Content-Security-Policy")!;
    expect(csp).toContain(`script-src 'nonce-${nonce}'`);
    expect(csp).toContain("connect-src 'self'");
    expect(csp).toContain("worker-src blob:");
    expect(r.headers.get("X-Robots-Tag")).toContain("noindex");
  });

  test("looks are closed until you sign in", async () => {
    const { b } = bucket();
    const e = env(b);
    expect(await (await call(req("/me/status"), e)).json()).toEqual({ signedIn: false });
    expect((await call(req("/me/looks"), e)).status).toBe(401);
    expect((await call(req("/me/looks/abc"), e)).status).toBe(401);
    const put = await call(req("/me/looks/abc", { method: "PUT", body: JSON.stringify(look("abc")) }), e);
    expect(put.status).toBe(401);
  });

  test("wrong password, then lockout", async () => {
    const e = env(bucket().b);
    const wrong = () =>
      call(req("/me/login", { method: "POST", body: JSON.stringify({ password: "nope" }), headers: { "CF-Connecting-IP": "9.9.9.9" } }), e);
    for (let i = 0; i < 4; i++) expect((await wrong()).status).toBe(401);
    const r = await wrong();
    expect(r.status).toBe(429);
    expect((await r.json()).error).toBe("locked");
  });

  test("no password set means nobody gets in", async () => {
    const r = await call(req("/me/login", { method: "POST", body: JSON.stringify({ password: "" }) }), {});
    expect(r.status).toBe(503);
    expect((await r.json()).error).toBe("setup");
  });

  test("signed in: save, list, read, delete", async () => {
    const { b, m } = bucket();
    const e = env(b);
    const cookie = await signIn(e);
    expect(await (await call(req("/me/status", { cookie }), e)).json()).toEqual({ signedIn: true });
    const put = await call(req("/me/looks/vsco-dump", { method: "PUT", cookie, body: JSON.stringify(look("vsco-dump")) }), e);
    expect(put.status).toBe(200);
    expect([...m.keys()]).toEqual(["dump/looks/vsco-dump.json"]);
    expect(await (await call(req("/me/looks", { cookie }), e)).json()).toEqual({ looks: ["vsco-dump"] });
    const got = await (await call(req("/me/looks/vsco-dump", { cookie }), e)).json();
    expect(got.name).toBe("Your VSCO look");
    expect((await call(req("/me/looks/vsco-dump", { method: "DELETE", cookie }), e)).status).toBe(200);
    expect(m.size).toBe(0);
  });

  test("rejects bad looks, other sites and a cards cookie", async () => {
    const { b } = bucket();
    const e = env(b);
    const cookie = await signIn(e);
    const bad = { ...look("x1"), lut16: "AAAA" };
    expect((await call(req("/me/looks/x1", { method: "PUT", cookie, body: JSON.stringify(bad) }), e)).status).toBe(400);
    expect((await call(req("/me/looks/x2", { method: "PUT", cookie, body: JSON.stringify(look("x1")) }), e)).status).toBe(400);
    expect((await call(req("/me/looks/x1", { method: "PUT", cookie, body: JSON.stringify({ ...look("x1"), extra: 1 }) }), e)).status).toBe(400);
    expect((await call(req("/me/looks/a.b", { cookie }), e)).status).toBe(400);
    const cross = await call(
      req("/me/looks/x1", { method: "PUT", cookie, headers: { Origin: "https://evil.example" }, body: JSON.stringify(look("x1")) }),
      e,
    );
    expect(cross.status).toBe(403);
    // A holiday-cards cookie (same secret, cards scope) opens nothing here.
    const cards = `tz_dump=${await signSession(e.CARDS_COOKIE_SECRET)}`;
    expect((await call(req("/me/looks", { cookie: cards }), e)).status).toBe(401);
  });

  test("changing the password signs every device out", async () => {
    const e = env(bucket().b);
    const cookie = await signIn(e);
    expect((await call(req("/me/looks", { cookie }), { ...e, DUMP_PASSWORD: "new one" })).status).toBe(401);
  });

  test("validLook accepts the app's format only", () => {
    expect(validLook(look("a"), "a")).toBeNull();
    expect(validLook({ ...look("a"), grain: { strength: 1, size: 1, x: 2 } }, "a")).toBe("bad grain");
    expect(validLook({ ...look("a"), name: "x".repeat(61) }, "a")).toBe("bad name");
    expect(validLook([], "a")).toBe("not an object");
  });

  test("cards cookies keep working", async () => {
    const v = await signSession("k");
    expect(await verifySession(v, "k")).toBe(true);
    expect(await verifySession(v, "k", Date.now(), "dump-x")).toBe(false);
  });
});
