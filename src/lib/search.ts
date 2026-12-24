export interface SearchableComponent {
  slug: string;
  name: string;
  description: string;
  category: string;
  categoryLabel: string;
  tags: string[];
}

/** Lowercase and strip accents so "Café" matches "cafe". */
export function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** How well normalized terms match: 0 when any of them matches nowhere, higher for the name. */
export function matchScore(
  item: { name: string; tags: string[]; group: string; description: string },
  terms: string[],
) {
  const name = normalize(item.name);
  const tags = item.tags.map(normalize);
  const category = normalize(item.group);
  const description = normalize(item.description);

  let total = 0;
  for (const term of terms) {
    if (name.startsWith(term) || name.split(/\s+/).some((word) => word.startsWith(term))) {
      total += 8;
    } else if (name.includes(term)) {
      total += 5;
    } else if (tags.some((tag) => tag.startsWith(term))) {
      total += 4;
    } else if (category.includes(term)) {
      total += 3;
    } else if (tags.some((tag) => tag.includes(term)) || description.includes(term)) {
      total += 1;
    } else {
      // Every term must match somewhere.
      return 0;
    }
  }
  return total;
}

/**
 * Filter by category and free-text query. Every query term must match the
 * name, tags, category or description; results are ranked so name matches
 * come first. With no query, the input order is kept.
 */
export function filterComponents<T extends SearchableComponent>(
  items: T[],
  query: string,
  category: string | null,
): T[] {
  const inCategory = category
    ? items.filter((item) => item.category === category)
    : items;

  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return inCategory;

  return inCategory
    .map((item, index) => ({ item, index, score: matchScore({ ...item, group: `${item.category} ${item.categoryLabel}` }, terms) }))
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((result) => result.item);
}
