import { generateResponse } from "@lovable.dev/ai-gateway";
import { plushies } from "./peluche";

export async function askPlushiesWithAI(prompt: string): Promise<Record<string, string>> {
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
      "Keep it playful and family friendly. Their owner is Travis.\n\nCast:\n" +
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
