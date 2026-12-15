import { describe, expect, test } from "bun:test";
import {
  COOKIE_MAX_AGE,
  LOCKOUT_MS,
  lockedFor,
  memoryTryStore,
  passwordMatches,
  readCookie,
  recordWrongTry,
  clearTries,
  safeNext,
  signSession,
  verifySession,
} from "./auth";
import { cards, zineViews } from "./cards";
import { handleCards, parseRange, type ByteRange } from "./worker";

describe("password", () => {
  test("matches only the exact password", async () => {
    expect(await passwordMatches("snowflake", "snowflake")).toBe(true);
    expect(await passwordMatches("snowflakE", "snowflake")).toBe(false);
    expect(await passwordMatches("snow", "snowflake")).toBe(false);
    expect(await passwordMatches("", "snowflake")).toBe(false);
  });
  test("no secret set = nobody gets in", async () => {
    expect(await passwordMatches("", undefined)).toBe(false);
    expect(await passwordMatches("anything", "")).toBe(false);
  });
});

describe("session cookie", () => {
  const secret = "test-secret-not-real";
  test("round-trips and expires after 30 days", async () => {
    const now = Date.now();
    const v = await signSession(secret, now);
    expect(await verifySession(v, secret, now)).toBe(true);
    expect(await verifySession(v, secret, now + (COOKIE_MAX_AGE + 1) * 1000)).toBe(false);
  });
  test("rejects tampering and the wrong secret", async () => {
    const v = await signSession(secret);
    const [exp, sig] = v.split(".");
    expect(await verifySession(`${Number(exp) + 999999}.${sig}`, secret)).toBe(false);
    expect(await verifySession(`${exp}.${sig!.slice(0, -1)}A`, secret)).toBe(false);
    expect(await verifySession(v, "other-secret")).toBe(false);
    expect(await verifySession(v, undefined)).toBe(false);
    expect(await verifySession("garbage", secret)).toBe(false);
  });
  test("reads the cookie header", () => {
    expect(readCookie("a=1; tz_cards=abc.def; b=2")).toBe("abc.def");
    expect(readCookie(null)).toBeUndefined();
  });
});

describe("redirect after login", () => {
  test("only allows same-host paths", () => {
    expect(safeNext("/2025")).toBe("/2025");
    expect(safeNext("https://evil.example")).toBe("/");
    expect(safeNext("//evil.example")).toBe("/");
    expect(safeNext("/\\evil.example")).toBe("/");
    expect(safeNext("/logout")).toBe("/");
    expect(safeNext(null)).toBe("/");
  });
});

describe("guess limiting", () => {
  test("5 wrong tries in 10 minutes locks for 10 minutes", async () => {
    const store = memoryTryStore();
    const t0 = 1_000_000;
    for (let i = 0; i < 4; i++) expect(await recordWrongTry(store, "1.2.3.4", t0 + i)).toBe(0);
    expect(await lockedFor(store, "1.2.3.4", t0 + 5)).toBe(0);
    expect(await recordWrongTry(store, "1.2.3.4", t0 + 10)).toBe(LOCKOUT_MS);
    expect(await lockedFor(store, "1.2.3.4", t0 + 60_000)).toBeGreaterThan(0);
    expect(await lockedFor(store, "5.6.7.8", t0 + 60_000)).toBe(0);
    expect(await lockedFor(store, "1.2.3.4", t0 + 10 + LOCKOUT_MS + 1)).toBe(0);
  });
  test("old tries fall out of the window; success clears", async () => {
    const store = memoryTryStore();
    for (let i = 0; i < 4; i++) await recordWrongTry(store, "ip", i);
    expect(await recordWrongTry(store, "ip", 11 * 60_000)).toBe(0); // new window
    await clearTries(store, "ip");
    expect(await lockedFor(store, "ip")).toBe(0);
  });
});

describe("zine layout", () => {
  test("cover alone, spreads, back alone", () => {
    expect(zineViews(8, false)).toEqual([[1], [2, 3], [4, 5], [6, 7], [8]]);
    expect(zineViews(8, true)).toEqual([[1], [2], [3], [4], [5], [6], [7], [8]]);
  });
});

describe("cards.json", () => {
  test("entries are well formed and hold no file paths", () => {
    const years = new Set<number>();
    for (const c of cards) {
      expect(years.has(c.year)).toBe(false);
      years.add(c.year);
      expect(["zine", "site"]).toContain(c.type);
      expect(c.ogImage).toBe(`/og/${c.year}.png`);
      if (c.type === "zine") {
        expect(c.pageOrder?.length).toBe(c.pageCount);
        expect([...c.pageOrder!].sort((a, b) => a - b)).toEqual(
          Array.from({ length: c.pageCount! }, (_, i) => i + 1),
        );
      }
    }
  });
});

describe("worker routing (no secrets, no bucket)", () => {
  const req = (url: string, init: RequestInit = {}) => new Request(url, init);
  test("main-site /cards links move to the cards host", async () => {
    const r = await handleCards(req("https://traviszane.com/cards/2025"), {});
    expect(r?.status).toBe(301);
    expect(r?.headers.get("Location")).toBe("https://cards.traviszane.com/2025");
    expect(await handleCards(req("https://traviszane.com/prints"), {})).toBeNull();
  });
  test("logged out: pages show the gate, files are 401", async () => {
    const page = await handleCards(
      req("https://cards.traviszane.com/2025", { headers: { Accept: "text/html" } }),
      {},
    );
    expect(page?.status).toBe(200);
    const body = await page!.text();
    expect(body).toContain("These cards are for friends and family. Please enter the password.");
    expect(body).toContain(
      'property="og:image" content="https://cards.traviszane.com/og/2025.png"',
    );
    expect(page?.headers.get("X-Robots-Tag")).toContain("noindex");
    for (const p of [
      "/files/2025/pages/en/01.webp",
      "/files/2025/print/en.pdf",
      "/files/2025/manifest.json",
      "/files/2025/cover.webp",
    ]) {
      expect((await handleCards(req("https://cards.traviszane.com" + p), {}))?.status).toBe(401);
    }
  });
  test("a forged cookie does not get in", async () => {
    const r = await handleCards(
      req("https://cards.traviszane.com/files/2025/cover.webp", {
        headers: { Cookie: "tz_cards=9999999999." + "A".repeat(43) },
      }),
      { CARDS_COOKIE_SECRET: "s" },
    );
    expect(r?.status).toBe(401);
  });
});

describe("video byte ranges", () => {
  test("parses the Range forms browsers send", () => {
    expect(parseRange("bytes=0-1")).toEqual({ offset: 0, length: 2 });
    expect(parseRange("bytes=100-")).toEqual({ offset: 100 });
    expect(parseRange("bytes=-500")).toEqual({ suffix: 500 });
    for (const bad of [null, "", "bytes=-", "bytes=5-2", "bytes=0-1,4-5", "items=0-1", "bytes=-0"])
      expect(parseRange(bad)).toBeNull();
  });

  test("logged in, a Range request gets 206 with the right slice", async () => {
    const data = new TextEncoder().encode("0123456789");
    const bucket = {
      async get(key: string, opts?: { range?: ByteRange }) {
        if (key !== "cards/2025/clip.mp4") return null;
        const r = opts?.range;
        const offset = !r ? 0 : "suffix" in r ? data.length - r.suffix : r.offset;
        const length = !r
          ? data.length
          : "suffix" in r
            ? r.suffix
            : (r.length ?? data.length - offset);
        const slice = data.slice(offset, offset + length);
        return {
          body: new Response(slice).body!,
          httpEtag: '"e"',
          size: data.length,
          range: r ? { offset, length: slice.length } : undefined,
          httpMetadata: { contentType: "video/mp4" },
          json: async () => ({}) as never,
        };
      },
    };
    const env = { CARDS_BUCKET: bucket, CARDS_COOKIE_SECRET: "s" };
    const cookie = `tz_cards=${await signSession("s")}`;
    const get = (range?: string) =>
      handleCards(
        new Request("https://cards.traviszane.com/files/2025/clip.mp4", {
          headers: { Cookie: cookie, ...(range ? { Range: range } : {}) },
        }),
        env,
      );
    const part = await get("bytes=2-4");
    expect(part?.status).toBe(206);
    expect(part?.headers.get("Content-Range")).toBe("bytes 2-4/10");
    expect(part?.headers.get("Content-Length")).toBe("3");
    expect(await part!.text()).toBe("234");
    const tail = await get("bytes=-3");
    expect(tail?.headers.get("Content-Range")).toBe("bytes 7-9/10");
    expect(await tail!.text()).toBe("789");
    const whole = await get();
    expect(whole?.status).toBe(200);
    expect(whole?.headers.get("Accept-Ranges")).toBe("bytes");
    expect(await whole!.text()).toBe("0123456789");
  });
});

describe("site-card caching", () => {
  test("a ?v= address is kept for good; a plain one revalidates", async () => {
    const bucket = {
      async get(key: string) {
        if (key !== "cards/2026/site/media/a.jpg") return null;
        return {
          body: new Response("img").body!,
          httpEtag: '"e"',
          size: 3,
          httpMetadata: { contentType: "image/jpeg" },
          json: async () => ({}) as never,
        };
      },
    };
    const env = { CARDS_BUCKET: bucket, CARDS_COOKIE_SECRET: "s" };
    const cookie = `tz_cards=${await signSession("s")}`;
    const get = (q: string) =>
      handleCards(
        new Request("https://cards.traviszane.com/2026/media/a.jpg" + q, { headers: { Cookie: cookie } }),
        env,
      );
    const versioned = await get("?v=20261215141343");
    expect(versioned?.status).toBe(200);
    expect(versioned?.headers.get("Cache-Control")).toBe("private, max-age=31536000, immutable");
    for (const q of ["", "?v=bad/value"]) {
      expect((await get(q))?.headers.get("Cache-Control")).toBe("private, no-cache");
    }
  });
});
