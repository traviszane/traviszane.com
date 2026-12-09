import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { askPlushiesWithAI, translateLinesToSpanish } from "./peluche.server";
import { untranslatedLines } from "./peluche-lines";
import { env } from "./ai.server";

// Chat is locked behind PELUCHE_PASSWORD so strangers can't spend the Gemini quota.
// No password set = chat stays locked.
function passwordOk(given: string): boolean {
  const want = env("PELUCHE_PASSWORD");
  if (!want || given.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}
const slow = () => new Promise((r) => setTimeout(r, 800)); // blunt guessing

export const unlockPlushies = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ password: z.string().max(200) }).parse(d))
  .handler(async ({ data }) => {
    const ok = passwordOk(data.password);
    if (!ok) await slow();
    return { ok };
  });

export const askPlushies = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ prompt: z.string().trim().min(1).max(300), place: z.string().max(60).default("a playground"), lang: z.enum(["en", "es"]).default("en"), password: z.string().max(200).default(""), to: z.array(z.string().max(40)).max(20).optional() }).parse(d))
  .handler(async ({ data }) => {
    if (!passwordOk(data.password)) {
      await slow();
      return { replies: {} as Record<string, string>, error: "locked" as string | null, locked: true };
    }
    try {
      return { replies: await askPlushiesWithAI(data.prompt, data.place, data.lang, data.to), error: null as string | null, locked: false };
    } catch (e) {
      console.error("askPlushies failed", e);
      return { replies: {} as Record<string, string>, error: "The plushies are napping. Try again in a moment.", locked: false };
    }
  });

// Spanish mode: the server decides which lines to translate (only the site's own lines),
// so this can't be used as a free translator, and caches the result per worker.
let spanish: Promise<Record<string, string>> | undefined;
export const translatePlushLines = createServerFn({ method: "POST" })
  .handler(async () => {
    try {
      spanish ??= (async () => {
        const lines = untranslatedLines();
        const out = lines.length ? await translateLinesToSpanish(lines) : [];
        return Object.fromEntries(lines.map((l, i) => [l, out[i] ?? l]));
      })();
      return { map: await spanish, error: null as string | null };
    } catch (e) {
      spanish = undefined;
      console.error("translatePlushLines failed", e);
      return { map: {} as Record<string, string>, error: "Los peluches no pudieron cambiar de idioma. Intenta otra vez." };
    }
  });
