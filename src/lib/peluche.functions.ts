import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { askPlushiesWithAI, translateLinesToSpanish } from "./peluche.server";

export const askPlushies = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ prompt: z.string().trim().min(1).max(300), place: z.string().max(60).default("a playground"), lang: z.enum(["en", "es"]).default("en") }).parse(d))
  .handler(async ({ data }) => {
    try {
      return { replies: await askPlushiesWithAI(data.prompt, data.place, data.lang), error: null as string | null };
    } catch (e) {
      console.error("askPlushies failed", e);
      return { replies: {} as Record<string, string>, error: "The plushies are napping. Try again in a moment." };
    }
  });

export const translatePlushLines = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ lines: z.array(z.string().max(400)).max(200) }).parse(d))
  .handler(async ({ data }) => {
    try {
      return { lines: await translateLinesToSpanish(data.lines), error: null as string | null };
    } catch (e) {
      console.error("translatePlushLines failed", e);
      return { lines: [] as string[], error: "Los peluches no pudieron cambiar de idioma. Intenta otra vez." };
    }
  });
