// JSON generation for server functions, backed by Google Gemini.
// Needs GEMINI_API_KEY; GEMINI_MODEL optionally overrides the model.
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export function env(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() ? v.trim() : undefined;
}

let gemini: GoogleGenAI | undefined;

/** Ask Gemini for JSON matching `schema`. */
export async function generateJson<T extends z.ZodType>(opts: {
  system: string;
  user: string;
  schema: T;
}): Promise<z.infer<T>> {
  const apiKey = env("GEMINI_API_KEY");
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set.");
  gemini ??= new GoogleGenAI({ apiKey, httpOptions: { timeout: 20_000 } });

  const res = await gemini.models.generateContent({
    model: env("GEMINI_MODEL") ?? DEFAULT_GEMINI_MODEL,
    contents: opts.user,
    config: {
      systemInstruction: opts.system,
      responseMimeType: "application/json",
      responseJsonSchema: z.toJSONSchema(opts.schema),
    },
  });
  const text = res.text;
  if (!text) throw new Error("Gemini returned an empty response.");
  return opts.schema.parse(JSON.parse(text));
}
