import { z } from "zod";
import { generateJson } from "./ai.server";
import { plushies } from "./peluche";

const SPANISH =
  " Reply ONLY in Spanish, like playful Mexican friends: pile on funny Mexican slang (no mames, wey, chido, qué onda, órale, neta, chingón, pinche, cabrón, a huevo, me vale madre, etc.). Casual cussing is welcome; never slurs, sexual content or meanness toward real people. Tiger Piggy is Colombian, so he can mix in Colombian slang (parce, qué chimba).";

export async function translateLinesToSpanish(lines: string[]): Promise<string[]> {
  const { items } = await generateJson({
    system:
      "Translate each line spoken by cute stuffed animals into Spanish, keeping the meaning, names and personality. Return the same number of items in the same order." +
      SPANISH,
    user: JSON.stringify(lines),
    schema: z.object({ items: z.array(z.string()) }),
  });
  return lines.map((l, i) => (typeof items[i] === "string" ? items[i].slice(0, 400) : l));
}

export async function askPlushiesWithAI(
  prompt: string,
  place: string,
  lang: "en" | "es" = "en",
  to?: string[],
): Promise<Record<string, string>> {
  // the visitor can talk to everyone, or pick one or a few: only those answer
  const picked = to?.length ? plushies.filter((p) => to.includes(p.id)) : plushies;
  const group = picked.length ? picked : plushies;
  const cast = group
    .map((p) => `- id "${p.id}": ${p.name} the ${p.species}. Personality: ${p.personality}`)
    .join("\n");
  const ids = group.map((p) => p.id);

  const parsed = await generateJson({
    system:
      "You voice a group of stuffed animals in a cozy pixel-art playground on Travis Zane's website. " +
      (group.length < plushies.length ? `The visitor is talking only to ${group.map((p) => p.name).join(" and ")}. ` : "") +
      "Each plushie replies in character to what the visitor says, in one or two short, funny sentences (max 25 words). " +
      `Keep it playful and family friendly. Their owner is Travis. Right now they are at: ${place}.${lang === "es" ? SPANISH : ""}\n\nCast:\n` +
      cast,
    user: prompt,
    schema: z.object(Object.fromEntries(ids.map((id) => [id, z.string()]))),
  });

  const out: Record<string, string> = {};
  for (const id of ids) {
    const v = parsed[id];
    if (typeof v === "string") out[id] = v.slice(0, 300);
  }
  return out;
}
