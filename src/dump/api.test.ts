import { describe, expect, test } from "bun:test";
import { signSession, verifySession } from "../cards/auth";
import { cleanText, handleDump, validLook, type DumpBucket } from "./api";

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
    expect(csp).toContain("media-src blob:");
    expect(r.headers.get("X-Robots-Tag")).toContain("noindex");
  });

  test("old private looks routes are gone", async () => {
    const e = env(bucket().b);
    expect(await (await call(req("/me/status"), e)).json()).toEqual({ signedIn: false });
    expect((await call(req("/me/looks"), e)).status).toBe(404);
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

  const submitReq = (body: unknown, ip = "2.2.2.2", origin = BASE) =>
    req("/library", { method: "POST", body: JSON.stringify(body), headers: { Origin: origin, "CF-Connecting-IP": ip } });

  test("library: submit, approve, read, remove", async () => {
    const { b, m } = bucket();
    const e = env(b);
    expect(await (await call(req("/library"), e)).json()).toEqual({ looks: [] });

    const sub = await call(submitReq({ look: { ...look("whatever"), name: "  Golden\u0007 hour  " }, by: "  K‮  " }), e);
    expect(sub.status).toBe(202);
    const keys = [...m.keys()];
    expect(keys.length).toBe(1);
    expect(keys[0]).toMatch(/^dump\/library\/pending\/[A-Za-z0-9_-]+\.json$/);
    const id = keys[0]!.split("/").pop()!.replace(".json", "");
    expect(id).not.toBe("whatever");

    // Nothing public until approved; the queue is the owner's only.
    expect(await (await call(req("/library"), e)).json()).toEqual({ looks: [] });
    expect((await call(req(`/library/${id}`), e)).status).toBe(404);
    expect((await call(req("/me/pending"), e)).status).toBe(401);
    expect((await call(req(`/me/pending/${id}`, { method: "POST" }), e)).status).toBe(401);

    const cookie = await signIn(e);
    const queue = await (await call(req("/me/pending", { cookie }), e)).json();
    expect(queue.looks).toHaveLength(1);
    expect(queue.looks[0]).toMatchObject({ id, name: "Golden hour", by: "K" });
    const one = await (await call(req(`/me/pending/${id}`, { cookie }), e)).json();
    expect(one.id).toBe(id);
    expect(validLook(one, id)).toBeNull();

    // Approving needs this page, not another site.
    const cross = await call(req(`/me/pending/${id}`, { method: "POST", cookie, headers: { Origin: "https://evil.example" } }), e);
    expect(cross.status).toBe(403);
    expect((await call(req(`/me/pending/${id}`, { method: "POST", cookie }), e)).status).toBe(200);
    expect(m.has(`dump/library/pending/${id}.json`)).toBe(false);
    expect(m.has(`dump/library/looks/${id}.json`)).toBe(true);

    const list = await (await call(req("/library"), e)).json();
    expect(list.looks).toEqual([{ id, name: "Golden hour", by: "K", created: expect.any(Number) }]);
    const pub = await (await call(req(`/library/${id}`), e)).json();
    expect(pub.name).toBe("Golden hour");
    expect(pub.lut16).toBe(lut16);

    expect((await call(req(`/library/${id}`, { method: "DELETE" }), e)).status).toBe(401);
    expect((await call(req(`/library/${id}`, { method: "DELETE", cookie }), e)).status).toBe(200);
    expect(await (await call(req("/library"), e)).json()).toEqual({ looks: [] });
    expect((await call(req(`/library/${id}`), e)).status).toBe(404);
  });

  test("library: reject drops a waiting look", async () => {
    const { b, m } = bucket();
    const e = env(b);
    expect((await call(submitReq({ look: look("x"), by: "" }, "3.3.3.3"), e)).status).toBe(202);
    const id = [...m.keys()][0]!.split("/").pop()!.replace(".json", "");
    const cookie = await signIn(e);
    expect((await call(req(`/me/pending/${id}`, { method: "DELETE", cookie }), e)).status).toBe(200);
    expect(m.size).toBe(0);
    expect(await (await call(req("/library"), e)).json()).toEqual({ looks: [] });
  });

  test("library: submissions are checked and limited", async () => {
    const { b, m } = bucket();
    const e = env(b);
    // Same-origin only: a missing or foreign Origin, or a cross-site fetch, is refused.
    expect((await call(req("/library", { method: "POST", body: JSON.stringify({ look: look("a") }) }), e)).status).toBe(403);
    expect((await call(submitReq({ look: look("a") }, "4.4.4.4", "https://evil.example"), e)).status).toBe(403);
    const sfs = req("/library", { method: "POST", body: JSON.stringify({ look: look("a") }), headers: { Origin: BASE, "Sec-Fetch-Site": "cross-site" } });
    expect((await call(sfs, e)).status).toBe(403);
    // Bad looks.
    expect((await call(submitReq({ look: { ...look("a"), lut16: "AAAA" } }, "4.4.4.4"), e)).status).toBe(400);
    expect((await call(submitReq({ look: { ...look("a"), extra: 1 } }, "4.4.4.4"), e)).status).toBe(400);
    expect((await call(submitReq({ by: "no look" }, "4.4.4.4"), e)).status).toBe(400);
    expect((await call(req("/library", { method: "POST", body: "nope", headers: { Origin: BASE } }), e)).status).toBe(400);
    expect(m.size).toBe(0);
    // Long names and credits are cut, not refused.
    expect((await call(submitReq({ look: { ...look("a"), name: "n".repeat(200) }, by: "b".repeat(200) }, "5.5.5.5"), e)).status).toBe(202);
    const rec = JSON.parse([...m.values()][0]!);
    expect(rec.entry.name).toHaveLength(60);
    expect(rec.entry.by).toHaveLength(40);
    // 5 a day per IP.
    for (let i = 0; i < 4; i++) expect((await call(submitReq({ look: look("a") }, "5.5.5.5"), e)).status).toBe(202);
    const sixth = await call(submitReq({ look: look("a") }, "5.5.5.5"), e);
    expect(sixth.status).toBe(429);
    expect((await sixth.json()).error).toBe("too many today");
  });

  test("library: at most 40 waiting", async () => {
    const { b, m } = bucket();
    const e = env(b);
    for (let i = 0; i < 40; i++) m.set(`dump/library/pending/p${i}.json`, "{}");
    const r = await call(submitReq({ look: look("a") }, "6.6.6.6"), e);
    expect(r.status).toBe(503);
    expect((await r.json()).error).toBe("queue full");
  });

  test("library: bad ids and methods", async () => {
    const e = env(bucket().b);
    const cookie = await signIn(e);
    expect((await call(req("/library/a.b"), e)).status).toBe(400);
    expect((await call(req("/me/pending/a.b", { cookie }), e)).status).toBe(400);
    expect((await call(req("/library", { method: "PUT" }), e)).status).toBe(405);
    expect((await call(req("/me/pending/nope", { method: "POST", cookie }), e)).status).toBe(404);
  });

  test("cleanText drops hidden characters and trims", () => {
    expect(cleanText(" a\u0000b‏ c\n d ", 60)).toBe("ab c d");
    expect(cleanText(null, 10)).toBe("");
    expect(cleanText("x".repeat(70), 60)).toHaveLength(60);
  });

  test("a cards cookie opens nothing here", async () => {
    const e = env(bucket().b);
    const cards = `tz_dump=${await signSession(e.CARDS_COOKIE_SECRET)}`;
    expect((await call(req("/me/pending", { cookie: cards }), e)).status).toBe(401);
  });

  test("changing the password signs every device out", async () => {
    const e = env(bucket().b);
    const cookie = await signIn(e);
    expect((await call(req("/me/pending", { cookie }), e)).status).toBe(200);
    expect((await call(req("/me/pending", { cookie }), { ...e, DUMP_PASSWORD: "new one" })).status).toBe(401);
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
