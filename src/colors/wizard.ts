import { PALETTES } from "./palettes";
import {
  AUDIENCES,
  FEELINGS,
  INDUSTRIES,
  type Audience,
  type Feeling,
  type Industry,
  type Palette,
} from "./types";

/**
 * The palette wizard's logic, kept apart from the UI so it can be tested.
 * Each answer narrows the palettes; an answer that would leave none is
 * skipped (and said so) instead of showing an empty page. What's left is
 * ranked by how many answers each palette matches, with the reasons.
 */

export interface Answers {
  industry?: Industry;
  audience?: Audience;
  feelings: Feeling[];
  boldness?: 1 | 2 | 3;
  mode?: "light" | "dark";
}

export const BOLDNESS = [
  {
    id: 1,
    label: "Quiet",
    hint: "Mostly neutral, color only where it matters",
  },
  { id: 2, label: "Balanced", hint: "Clear brand color without shouting" },
  { id: 3, label: "Loud", hint: "Color everywhere, full of energy" },
] as const;

const label = <T extends { id: string }>(
  list: readonly (T & { label: string })[],
  id: string,
) => list.find((item) => item.id === id)?.label.toLowerCase() ?? id;

type Step = {
  key: keyof Answers;
  test: (palette: Palette) => boolean;
  reason: string;
};

function steps(answers: Answers): Step[] {
  const list: Step[] = [];
  if (answers.industry) {
    const industry = answers.industry;
    list.push({
      key: "industry",
      test: (p) => p.industries.includes(industry),
      reason: `suits ${label(INDUSTRIES, industry)}`,
    });
  }
  if (answers.audience) {
    const audience = answers.audience;
    list.push({
      key: "audience",
      test: (p) => p.audiences.includes(audience),
      reason: `speaks to ${label(AUDIENCES, audience)}`,
    });
  }
  for (const feeling of answers.feelings) {
    list.push({
      key: "feelings",
      test: (p) => p.feelings.includes(feeling),
      reason: `feels ${label(FEELINGS, feeling)}`,
    });
  }
  if (answers.boldness) {
    const boldness = answers.boldness;
    list.push({
      key: "boldness",
      test: (p) => p.boldness === boldness,
      reason: `is ${BOLDNESS[boldness - 1].label.toLowerCase()}`,
    });
  }
  if (answers.mode) {
    const mode = answers.mode;
    list.push({
      key: "mode",
      test: (p) => p.mode === mode,
      reason: `is designed ${mode} first`,
    });
  }
  return list;
}

export interface Match {
  palette: Palette;
  /** What it matches, in the order the questions were asked. */
  reasons: string[];
  score: number;
}

export function matchPalettes(
  answers: Answers,
  palettes: Palette[] = PALETTES,
) {
  let remaining = palettes;
  const skipped: string[] = [];
  const all = steps(answers);
  const lead = (palette: Palette) => {
    const index = palette.feelings.findIndex((feeling) =>
      answers.feelings.includes(feeling),
    );
    return index === -1 ? 0 : palette.feelings.length - index;
  };
  for (const step of all) {
    const narrowed = remaining.filter(step.test);
    if (narrowed.length > 0) remaining = narrowed;
    else skipped.push(step.reason);
  }
  const matches: Match[] = remaining
    .map((palette) => {
      const hits = all.filter((step) => step.test(palette));
      // Industry and feelings say the most about a brand; mode the least.
      const weight = (key: keyof Answers) =>
        key === "industry"
          ? 4
          : key === "feelings"
            ? 3
            : key === "mode"
              ? 1
              : 2;
      return {
        palette,
        reasons: hits.map((step) => step.reason),
        score: hits.reduce((sum, step) => sum + weight(step.key), 0),
      };
    })
    // Ties go to the palette whose own leading feeling was asked for.
    .sort(
      (a, b) =>
        b.score - a.score ||
        lead(b.palette) - lead(a.palette) ||
        a.palette.name.localeCompare(b.palette.name),
    );
  return { matches, skipped };
}
