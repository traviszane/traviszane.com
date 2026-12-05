import { plushies, loveLines, reactionLines, danceLines } from "./peluche";
import { scenes } from "./peluche-scenes";
import { placeLines } from "./peluche-place-lines";
import { PELUCHE_ES } from "./peluche-es";

/** Every built-in plushie/scene line that has no hand-written Spanish in PELUCHE_ES. */
export function untranslatedLines(): string[] {
  const all = new Set<string>();
  for (const p of plushies) { all.add(p.greeting); p.hoverLines.forEach((l) => all.add(l)); }
  Object.values(loveLines).forEach((ls) => ls?.forEach((l) => all.add(l)));
  Object.values(reactionLines).forEach((r) => Object.values(r).forEach((l) => l && all.add(l)));
  Object.values(danceLines).forEach((l) => l && all.add(l));
  scenes.forEach((s) => { all.add(s.label); Object.values(s.favoriteLine).forEach((l) => l && all.add(l)); });
  Object.values(placeLines).forEach((r) => Object.values(r).forEach((l) => l && all.add(l)));
  return [...all].filter((l) => !(l in PELUCHE_ES));
}
