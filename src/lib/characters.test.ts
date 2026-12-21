import { expect, test } from "bun:test";
import { characterList } from "./characters";

// Design rule for character pages: each main section leads with three full cards, then compact cards;
// side sections ("Side Quests") are compact only.
test("every quest section follows the three-full-cards rule", () => {
  for (const c of characterList) {
    const groups = new Map<string, boolean[]>();
    for (const ch of c.chapters) {
      expect(ch.group, `${c.id}/${ch.slug} is not placed in a section`).toBeTruthy();
      groups.set(ch.group!, [...(groups.get(ch.group!) ?? []), !!ch.featured]);
    }
    for (const [group, featured] of groups) {
      const side = /side quests/i.test(group);
      const expected = featured.map((_, i) => !side && i < 3);
      expect(featured, `${c.id}: "${group}"`).toEqual(expected);
      if (!side) expect(featured.length, `${c.id}: "${group}" needs at least three quests`).toBeGreaterThanOrEqual(3);
    }
  }
});
