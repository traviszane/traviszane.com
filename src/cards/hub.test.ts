import { describe, expect, test } from "bun:test";
import { handleCards } from "./worker";

const env = { CARDS_PASSWORD: "test-password-123", CARDS_COOKIE_SECRET: "x".repeat(48) };
const get = (path: string, headers: Record<string, string> = {}) =>
  handleCards(
    new Request(`https://cards.traviszane.com${path}`, { headers: { Accept: "text/html", ...headers } }),
    env,
  );

async function signIn(): Promise<string> {
  const res = await handleCards(
    new Request("https://cards.traviszane.com/login", {
      method: "POST",
      headers: { Origin: "https://cards.traviszane.com", "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ password: env.CARDS_PASSWORD, next: "/2026?lang=es" }),
    }),
    env,
  );
  expect(res!.status).toBe(303);
  expect(res!.headers.get("Location")).toBe("/2026?lang=es");
  return res!.headers.get("Set-Cookie")!.split(";")[0]!;
}

describe("public hub", () => {
  test("logged out, the hub shows the cards and the About section, and nothing gated", async () => {
    const res = await get("/");
    expect(res!.status).toBe(200);
    expect(res!.headers.get("X-Robots-Tag")).toContain("noindex");
    const body = await res!.text();
    expect(body).toContain('href="/2026"');
    expect(body).toContain("Holiday cards are a tradition");
    expect(body).toContain("P.S. The password is global for all cards");
    expect(body).toContain('id="about"');
    expect(body).not.toContain("/files/");
    expect(body).not.toContain("Close cards");
    expect(body).not.toContain('name="password"');
  });

  test("logged out, a card asks for the password and keeps ?lang", async () => {
    const res = await get("/2026?lang=es");
    expect(res!.status).toBe(200);
    const body = await res!.text();
    expect(body).toContain('name="password"');
    expect(body).toContain('value="/2026?lang=es"');
    expect(body).toContain("← All holiday cards");
    expect(body).toContain('href="/#about"');
  });

  test("logged out, card files stay locked", async () => {
    for (const p of ["/files/2026/cover.webp", "/files/2026/site/index.html", "/2026/app.js"]) {
      const res = await get(p, { Accept: "*/*" });
      expect(res!.status).toBe(401);
    }
  });

  test("one sign-in opens the hub's covers and every card", async () => {
    const cookie = await signIn();
    const hub = await (await get("/", { Cookie: cookie }))!.text();
    expect(hub).toContain("/files/2026/cover.webp");
    expect(hub).toContain("Close cards");
    const other = await get("/2025", { Cookie: cookie });
    expect(other!.status).not.toBe(401);
    expect(await other!.text()).not.toContain('name="password"');
  });
});

describe("year links", () => {
  test("each card links to the next newer card on the left and the next older one on the right", async () => {
    const { yearNav } = await import("./pages");
    const all = [{ year: 2027 }, { year: 2026 }, { year: 2025 }] as Parameters<typeof yearNav>[1];
    const mid = yearNav(2026, all);
    expect(mid.indexOf('href="/2027"')).toBeGreaterThan(-1);
    expect(mid.indexOf('href="/2027"')).toBeLessThan(mid.indexOf('href="/2025"'));
    expect(yearNav(2027, all)).not.toContain("/2028");
    expect(yearNav(2025, all)).not.toContain("2024");
    expect(yearNav(2025, [{ year: 2025 }] as typeof all)).toBe("");
  });
});

describe("site card year links", () => {
  const page = "<html><body><p>letter</p><footer>cards.traviszane.com · 2026</footer></body></html>";
  const bucket = {
    async get(key: string) {
      if (key !== "cards/2026/site/index.html") return null;
      return { body: new Response(page).body, size: page.length, httpEtag: '"abc"', httpMetadata: { contentType: "text/html" } };
    },
  };
  test("the 2026 page gets a link to 2025 before its footer, and its ETag follows the links", async () => {
    const cookie = await signIn();
    const e = { ...env, CARDS_BUCKET: bucket };
    const req = (h: Record<string, string> = {}) =>
      handleCards(new Request("https://cards.traviszane.com/2026/", { headers: { Accept: "text/html", Cookie: cookie, ...h } }), e);
    const res = await req();
    expect(res!.status).toBe(200);
    const body = await res!.text();
    expect(body).toContain('href="/2025"');
    expect(body.indexOf('class="yr-nav"')).toBeLessThan(body.indexOf("<footer"));
    const etag = res!.headers.get("ETag")!;
    expect(etag).toMatch(/^"abc-yn[0-9a-z]+"$/);
    expect((await req({ "If-None-Match": etag }))!.status).toBe(304);
    expect((await req({ "If-None-Match": '"abc"' }))!.status).toBe(200);
  });
});

describe("make-your-own template", () => {
  const files: Record<string, string> = {
    "template/2026/site/index.html": "<html><body>sample card</body></html>",
    "template/2026/site/engine/app.js": "/* engine */",
    "template/2026/holiday-card-template-2026.zip": "PK-zip",
  };
  const bucket = {
    async get(key: string) {
      const v = files[key];
      if (v === undefined) return null;
      return { body: new Response(v).body, size: v.length, httpEtag: '"t"', httpMetadata: {} };
    },
  };
  const e = { ...env, CARDS_BUCKET: bucket };
  const open = (path: string) =>
    handleCards(
      new Request(`https://cards.traviszane.com${path}`, { headers: { Accept: "*/*" } }),
      e,
    );

  test("the hub shows the 2026 kit with its sample card and download", async () => {
    const body = await (await get("/"))!.text();
    expect(body).toContain('class="kit"');
    expect(body).toContain('href="/template/2026/"');
    expect(body).toContain('href="/template/2026/holiday-card-template-2026.zip" download');
    expect(body).toContain("Sample Card");
    expect(body).toContain("I design each card myself");
    expect(body).toContain("A digital letter with interactive highlights and a full media gallery.");
  });

  test("the sample card and the zip open without the password", async () => {
    const page = await open("/template/2026/");
    expect(page!.status).toBe(200);
    expect(page!.headers.get("Content-Type")).toContain("text/html");
    expect(page!.headers.get("X-Robots-Tag")).toContain("noindex");
    expect(await page!.text()).toContain("sample card");
    const js = await open("/template/2026/engine/app.js");
    expect(js!.status).toBe(200);
    expect(js!.headers.get("Content-Type")).toContain("javascript");
    const zip = await open("/template/2026/holiday-card-template-2026.zip");
    expect(zip!.status).toBe(200);
    expect(zip!.headers.get("Content-Type")).toBe("application/zip");
    expect(zip!.headers.get("Content-Disposition")).toContain(
      'filename="holiday-card-template-2026.zip"',
    );
  });

  test("the first addresses move to the 2026 ones", async () => {
    for (const [from, to] of [
      ["/template", "/template/2026/"],
      ["/template/", "/template/2026/"],
      ["/template/2026", "/template/2026/"],
      ["/template/holiday-card-template.zip", "/template/2026/holiday-card-template-2026.zip"],
    ]) {
      const res = await open(from!);
      expect(res!.status).toBe(301);
      expect(res!.headers.get("Location")).toBe(to!);
    }
  });

  test("it reaches nothing outside template/<year>/", async () => {
    for (const p of [
      "/template/2026/..%2f..%2fcards%2f2026%2fmanifest.json",
      "/template/2026/.%2e/og/2026.png",
      "/template/2026/missing.js",
      "/template/2025/",
      "/template/engine/app.js",
    ])
      expect((await open(p))!.status).toBe(404);
    // a plain ../ is resolved by the URL itself, so it leaves /template/ and meets the password
    expect((await open("/template/../files/2026/cover.webp"))!.status).toBe(401);
  });
});
