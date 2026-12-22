/**
 * The color registry: curated by hand, no AI. Every color and palette uses
 * the fixed word lists below, so filters, the wizard and the data can't
 * drift apart. tests/colors.test.ts checks every entry.
 */

export const FAMILIES = [
  { id: "red", label: "Reds" },
  { id: "orange", label: "Oranges" },
  { id: "yellow", label: "Yellows" },
  { id: "green", label: "Greens" },
  { id: "teal", label: "Teals" },
  { id: "blue", label: "Blues" },
  { id: "purple", label: "Purples" },
  { id: "pink", label: "Pinks" },
  { id: "brown", label: "Browns" },
  { id: "neutral", label: "Neutrals" },
] as const;
export type Family = (typeof FAMILIES)[number]["id"];

/** How a color or palette tends to feel. The first eight are the wizard's choices. */
export const FEELINGS = [
  { id: "trustworthy", label: "Trustworthy" },
  { id: "calm", label: "Calm" },
  { id: "energetic", label: "Energetic" },
  { id: "playful", label: "Playful" },
  { id: "premium", label: "Premium" },
  { id: "natural", label: "Natural" },
  { id: "friendly", label: "Friendly" },
  { id: "creative", label: "Creative" },
  { id: "passionate", label: "Passionate" },
  { id: "warm", label: "Warm" },
  { id: "fresh", label: "Fresh" },
  { id: "optimistic", label: "Optimistic" },
  { id: "romantic", label: "Romantic" },
  { id: "mysterious", label: "Mysterious" },
  { id: "serious", label: "Serious" },
  { id: "clean", label: "Clean" },
  { id: "cozy", label: "Cozy" },
  { id: "bold", label: "Bold" },
  { id: "timeless", label: "Timeless" },
  { id: "earthy", label: "Earthy" },
] as const;
export type Feeling = (typeof FEELINGS)[number]["id"];
export const WIZARD_FEELINGS: Feeling[] = [
  "trustworthy",
  "calm",
  "energetic",
  "playful",
  "premium",
  "natural",
  "friendly",
  "creative",
];

export const INDUSTRIES = [
  { id: "finance", label: "Finance and banking" },
  { id: "tech", label: "Software and developer tools" },
  { id: "health", label: "Health and wellness" },
  { id: "education", label: "Education" },
  { id: "food", label: "Food and drink" },
  { id: "beauty", label: "Fashion and beauty" },
  { id: "kids", label: "Kids and family" },
  { id: "nature", label: "Outdoors and sustainability" },
  { id: "creative", label: "Creative studios and media" },
  { id: "community", label: "Nonprofits and community" },
] as const;
export type Industry = (typeof INDUSTRIES)[number]["id"];

export const AUDIENCES = [
  { id: "professionals", label: "Professionals and businesses" },
  { id: "everyone", label: "Everyday people" },
  { id: "young", label: "Young adults" },
  { id: "kids", label: "Children and parents" },
  { id: "luxury", label: "People buying something special" },
] as const;
export type Audience = (typeof AUDIENCES)[number]["id"];

export interface FamilyInfo {
  id: Family;
  /** Common associations in Western design, as a sentence or two. */
  associations: string;
  /** Where meanings differ in other cultures. */
  culture: string;
  usedFor: Industry[];
}

export interface Color {
  slug: string;
  name: string;
  hex: string;
  family: Family;
  /** One sentence: what it looks like and where it shines. */
  description: string;
  feelings: Feeling[];
  /** Hand-picked colors that go well with it (slugs). */
  companions: string[];
}

export interface Palette {
  slug: string;
  name: string;
  description: string;
  /** Color slugs by role. Base fills most of the page, support the sections, accent the actions. */
  base: string;
  support: string;
  accent: string;
  text: string;
  /** Share of each role, base / support / accent. Adds up to 100. */
  proportions: [number, number, number];
  /** Why these colors work together. */
  why: string;
  feelings: Feeling[];
  industries: Industry[];
  audiences: Audience[];
  /** 1 quiet, 2 balanced, 3 loud. */
  boldness: 1 | 2 | 3;
  mode: "light" | "dark";
}
