import { generateResponse } from "@lovable.dev/ai-gateway";
import { plushies } from "./peluche";

const SPANISH =
  " Reply ONLY in Spanish, like playful Mexican friends: pile on funny Mexican slang (no mames, wey, chido, qué onda, órale, neta, chingón, pinche, cabrón, a huevo, me vale madre, etc.). Casual cussing is welcome; never slurs, sexual content or meanness toward real people. Tiger Piggy is Colombian, so he can mix in Colombian slang (parce, qué chimba).";

function textOf(res: unknown): string {
  const r = res as { output_text?: string; output?: Array<{ content?: Array<{ type: string; text?: string }> }> };
  if (r.output_text) return r.output_text;
  let t = "";
  for (const item of r.output ?? []) for (const c of item.content ?? []) if (c.type === "output_text" && c.text) t += c.text;
  return t;
}

export async function translateLinesToSpanish(lines: string[]): Promise<string[]> {
  const res = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions:
      "Translate each line spoken by cute stuffed animals into Spanish, keeping the meaning, names and personality. Return the same number of items in the same order." + SPANISH,
    input: [{ role: "user", content: JSON.stringify(lines) }],
    text: {
      format: {
        type: "json_schema",
        name: "translations",
        strict: true,
        schema: { type: "object", properties: { items: { type: "array", items: { type: "string" } } }, required: ["items"], additionalProperties: false },
      },
    },
  });
  const parsed = JSON.parse(textOf(res)) as { items?: unknown };
  const items = Array.isArray(parsed.items) ? parsed.items : [];
  return lines.map((l, i) => (typeof items[i] === "string" ? (items[i] as string).slice(0, 400) : l));
}

export async function askPlushiesWithAI(prompt: string, place: string, lang: "en" | "es" = "en"): Promise<Record<string, string>> {
  const cast = plushies
    .map((p) => `- id "${p.id}": ${p.name} the ${p.species}. Personality: ${p.personality}`)
    .join("\n");
  const ids = plushies.map((p) => p.id);
  const properties = Object.fromEntries(ids.map((id) => [id, { type: "string" }]));

  const res = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions:
      "You voice a group of stuffed animals in a cozy pixel-art playground on Travis Zane's website. " +
      "Each plushie replies in character to what the visitor says, in one or two short, funny sentences (max 25 words). " +
      `Keep it playful and family friendly. Their owner is Travis. Right now they are at: ${place}.${lang === "es" ? SPANISH : ""}\n\nCast:\n` +
      cast,
    input: [{ role: "user", content: prompt }],
    text: {
      format: {
        type: "json_schema",
        name: "plush_replies",
        strict: true,
        schema: { type: "object", properties, required: ids, additionalProperties: false },
      },
    },
  });

  const r = res as unknown as { output_text?: string; output?: Array<{ type: string; content?: Array<{ type: string; text?: string }> }> };
  let text = r.output_text ?? "";
  if (!text) {
    for (const item of r.output ?? []) {
      for (const c of item.content ?? []) if (c.type === "output_text" && c.text) text += c.text;
    }
  }
  const parsed = JSON.parse(text) as Record<string, unknown>;
  const out: Record<string, string> = {};
  for (const id of ids) {
    const v = parsed[id];
    if (typeof v === "string") out[id] = v.slice(0, 300);
  }
  return out;
}
