// Every TA step names a real scene, and every hidden answer waits on a real
// tap-guess in that step's text.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as M1 from "../taC1M1Figures";
import * as M2 from "../taC1M2Figures";
import * as M3 from "../taC1M3Figures";
import * as M4 from "../taC1M4Figures";
import * as M5 from "../taC1M5Figures";
import * as M6 from "../taC1M6Figures";
import * as M7 from "../taC1M7Figures";
import * as M8 from "../taC1M8Figures";
import { VIEWS } from "./taViews";

const load = (n) => JSON.parse(readFileSync(new URL(`../../../../../../fined_backend/tests/course_safety/fixtures/ta_c1_m${n}_cards.json`, import.meta.url), "utf8"));
const chaptersOf = (m) => Object.entries(m).filter(([k]) => k.startsWith("TA1M")).sort().map(([, v]) => v);
const mods = [[1, [M1.TA1M1_CH1, M1.TA1M1_CH2, M1.TA1M1_CH3, M1.TA1M1_CH4]], [2, [M2.TA1M2_CH1, M2.TA1M2_CH2, M2.TA1M2_CH3, M2.TA1M2_CH4]], [3, [M3.TA1M3_CH1, M3.TA1M3_CH2, M3.TA1M3_CH3, M3.TA1M3_CH4, M3.TA1M3_CH5]], [4, chaptersOf(M4)], [5, chaptersOf(M5)], [6, chaptersOf(M6)], [7, chaptersOf(M7)], [8, chaptersOf(M8)]];

describe("TA scenes", () => {
  for (const [n, chapters] of mods) {
    it(`module ${n}: views exist, reveals match guesses`, () => {
      const cards = load(n);
      const narr = (cards.cards || cards).filter((c) => c.card_type === "narrative");
      expect(narr.length).toBe(chapters.length);
      narr.forEach((c, k) => {
        expect(chapters[k].steps.length).toBe(c.steps.length);
        c.steps.forEach((st, j) => {
          const s = chapters[k].steps[j];
          expect(s.view === "chart" || typeof VIEWS[s.view] === "function", `${st.step_id} ${s.view}`).toBe(true);
          if (s.reveal) expect(s.reveal).toBe(st.step_id);
          if (s.reveal) expect(st.interaction?.kind).toBe("tap_guess");
        });
      });
    });
  }
});
