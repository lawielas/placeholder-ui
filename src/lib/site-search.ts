import { matchScore, normalize } from "./search";

export const SEARCH_KINDS = [
  { id: "page", label: "Pages" },
  { id: "component", label: "Components" },
  { id: "palette", label: "Palettes" },
  { id: "color", label: "Colors" },
  { id: "font", label: "Fonts" },
  { id: "pairing", label: "Font pairings" },
] as const;
export type SearchKind = (typeof SEARCH_KINDS)[number]["id"];

/** One place on the site. Sent as JSON, so it holds plain data only. */
export interface SearchEntry {
  kind: SearchKind;
  title: string;
  href: string;
  description: string;
  /** Other words people may look for: tags, feelings, a hex code. */
  keywords: string[];
  /** Swatches, for colors and palettes. */
  colors?: string[];
}

export interface SearchGroup {
  kind: SearchKind;
  label: string;
  entries: SearchEntry[];
}

/**
 * Results grouped by kind, best group first. Each group is capped so one
 * kind can't push the others off the list. An empty query lists the pages.
 */
export function searchSite(entries: SearchEntry[], query: string, perGroup = 6): SearchGroup[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const scored = entries
    .map((entry, index) => ({
      entry,
      index,
      score: terms.length
        ? matchScore({ name: entry.title, tags: entry.keywords, group: entry.kind, description: entry.description }, terms)
        : Number(entry.kind === "page"),
    }))
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index);

  return SEARCH_KINDS.map(({ id, label }) => {
    const matches = scored.filter((result) => result.entry.kind === id);
    return {
      kind: id,
      label,
      best: matches[0]?.score ?? 0,
      entries: matches.slice(0, terms.length ? perGroup : 20).map((result) => result.entry),
    };
  })
    .filter((group) => group.entries.length > 0)
    .sort((a, b) => b.best - a.best)
    .map(({ kind, label, entries: items }) => ({ kind, label, entries: items }));
}
