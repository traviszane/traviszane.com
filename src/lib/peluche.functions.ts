import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { askPlushiesWithAI } from "./peluche.server";

export const askPlushies = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ prompt: z.string().trim().min(1).max(300) }).parse(d))
  .handler(async ({ data }) => {
    try {
      return { replies: await askPlushiesWithAI(data.prompt), error: null as string | null };
    } catch (e) {
      console.error("askPlushies failed", e);
      return { replies: {} as Record<string, string>, error: "The plushies are napping. Try again in a moment." };
    }
  });
