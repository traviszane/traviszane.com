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
