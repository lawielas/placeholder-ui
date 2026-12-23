import type { Feeling, Industry } from "@/colors/types";

import { requireTypeface, type Typeface } from "./typefaces";

/**
 * Heading and body pairings, curated by hand. Each says why the two work
 * together and suggests a palette to see them in. The body font always
 * has the "body" role, so every pairing reads well in paragraphs.
 * src/fonts/fonts.test.ts checks every entry.
 */

export interface Pairing {
  slug: string;
  name: string;
  /** Font ids. The same id twice is a one-family pairing. */
  heading: string;
  body: string;
  /** The heading weight that suits this pairing (static fonts: one they ship). */
  headingWeight: 400 | 500 | 600 | 700 | 800;
  description: string;
  /** Why these two work together. */
  why: string;
  feelings: Feeling[];
  industries: Industry[];
  /** A palette slug to preview the pairing in. */
  palette: string;
}

export const PAIRINGS: Pairing[] = [
  {
    slug: "quiet-product",
    name: "Quiet product",
    heading: "inter",
    body: "inter",
    headingWeight: 600,
    description: "One neutral family for a product that lets the data and the actions lead.",
    why: "Using one family keeps the page calm: headings stand out by weight and size alone. Inter's tall lowercase stays clear in dense tables and small labels.",
    feelings: ["clean", "trustworthy", "calm"],
    industries: ["tech", "finance"],
    palette: "quiet-software",
  },
  {
    slug: "launch-notes",
    name: "Launch notes",
    heading: "bricolage-grotesque",
    body: "inter",
    headingWeight: 700,
    description: "A characterful grotesque for headlines over a calm, reliable body.",
    why: "Bricolage's ink traps and tight spacing give headlines a crafted, confident voice. Inter underneath shares its grotesque skeleton, so the change in tone never feels like a clash.",
    feelings: ["creative", "energetic", "bold"],
    industries: ["tech", "creative"],
    palette: "launch-day",
  },
  {
    slug: "open-source",
    name: "Open source",
    heading: "space-grotesk",
    body: "ibm-plex-sans",
    headingWeight: 700,
    description: "Mechanical, slightly odd headlines with an engineered body.",
    why: "Space Grotesk comes from a monospace, and Plex Sans was drawn for engineers: both have squared-off details, so they feel like one technical system with two voices.",
    feelings: ["creative", "serious", "bold"],
    industries: ["tech"],
    palette: "terminal",
  },
  {
    slug: "steady-ledger",
    name: "Steady ledger",
    heading: "source-serif-4",
    body: "source-sans-3",
    headingWeight: 600,
    description: "A serif for authority, a sans for clarity: the classic finance pairing.",
    why: "Source Serif and Source Sans were designed as partners, with matching proportions and x-heights. The serif headings add tradition and trust, and the sans keeps numbers and forms easy.",
    feelings: ["trustworthy", "serious", "timeless"],
    industries: ["finance", "community"],
    palette: "trusted-ledger",
  },
  {
    slug: "modern-money",
    name: "Modern money",
    heading: "manrope",
    body: "inter",
    headingWeight: 700,
    description: "Rounded, modern headlines with a dependable interface body.",
    why: "Manrope's round letters soften the headlines so money feels approachable, while Inter keeps balances and tables crisp. Both are clean sans serifs, so contrast comes from shape, not style.",
    feelings: ["clean", "trustworthy", "fresh"],
    industries: ["finance", "tech"],
    palette: "modern-money",
  },
  {
    slug: "front-page",
    name: "Front page",
    heading: "playfair-display",
    body: "source-sans-3",
    headingWeight: 700,
    description: "High-contrast serif headlines over a clean humanist sans.",
    why: "Playfair's sharp contrast is beautiful large and fragile small, so it gets the headlines only. Source Sans is calm and narrow: it carries the reading without competing.",
    feelings: ["premium", "timeless", "creative"],
    industries: ["creative", "beauty"],
    palette: "gallery-white",
  },
  {
    slug: "long-read",
    name: "Long read",
    heading: "newsreader",
    body: "newsreader",
    headingWeight: 600,
    description: "One serif family for articles, essays and documentation people read end to end.",
    why: "Newsreader's optical sizes change the letter shapes between caption, body and display sizes, so one family does every job well. A single serif keeps long reading comfortable and uninterrupted.",
    feelings: ["timeless", "calm", "trustworthy"],
    industries: ["education", "creative", "community"],
    palette: "archive",
  },
  {
    slug: "atelier",
    name: "Atelier",
    heading: "instrument-serif",
    body: "instrument-sans",
    headingWeight: 400,
    description: "An elegant condensed serif with its sister sans.",
    why: "Instrument Serif and Instrument Sans come from the same studio and share narrow, precise proportions. The serif's single weight is drawn to be used large, and the sans takes every small size.",
    feelings: ["premium", "creative", "romantic"],
    industries: ["beauty", "creative"],
    palette: "atelier",
  },
  {
    slug: "sunday-kitchen",
    name: "Sunday kitchen",
    heading: "fraunces",
    body: "work-sans",
    headingWeight: 600,
    description: "Soft, homemade serif headlines with a sturdy, plain-spoken body.",
    why: "Fraunces's wonky curves feel handmade and warm, like a family recipe. Work Sans is simple and practical, so menus, prices and opening hours stay clear.",
    feelings: ["warm", "cozy", "friendly"],
    industries: ["food", "community"],
    palette: "sunday-kitchen",
  },
  {
    slug: "corner-bakery",
    name: "Corner bakery",
    heading: "young-serif",
    body: "figtree",
    headingWeight: 400,
    description: "A heavy retro serif with a cheerful modern sans.",
    why: "Young Serif has the weight and soft shapes of old shop signs; it has a single weight, so it's always a confident headline. Figtree's friendly curves echo its warmth in a cleaner form.",
    feelings: ["warm", "friendly", "cozy"],
    industries: ["food"],
    palette: "bakery-box",
  },
  {
    slug: "clear-care",
    name: "Clear care",
    heading: "lexend",
    body: "atkinson-hyperlegible-next",
    headingWeight: 600,
    description: "Two fonts built for legibility, for health services and public information.",
    why: "Lexend was designed to make reading easier, and Atkinson Hyperlegible to keep letters like I, l and 1 apart for low-vision readers. Together they put clarity first, which is what people need from care.",
    feelings: ["trustworthy", "calm", "friendly"],
    industries: ["health", "community", "education"],
    palette: "clinic",
  },
  {
    slug: "classroom",
    name: "Classroom",
    heading: "fredoka",
    body: "nunito",
    headingWeight: 600,
    description: "Bubbly headlines with a soft, rounded body that's still easy to read.",
    why: "Both have rounded stroke ends, so they feel like one friendly voice. Fredoka is the excited one for titles; Nunito is calmer and holds up in paragraphs and instructions.",
    feelings: ["playful", "friendly", "optimistic"],
    industries: ["kids", "education"],
    palette: "classroom",
  },
  {
    slug: "sticker-book",
    name: "Sticker book",
    heading: "unbounded",
    body: "rubik",
    headingWeight: 800,
    description: "Very wide, loud headlines with a chunky, friendly body.",
    why: "Unbounded's huge width makes a few words feel like a sticker. Rubik's slightly rounded corners share its playful build but stay compact enough to read.",
    feelings: ["playful", "bold", "energetic"],
    industries: ["kids", "creative"],
    palette: "sticker-book",
  },
  {
    slug: "slow-morning",
    name: "Slow morning",
    heading: "lora",
    body: "karla",
    headingWeight: 500,
    description: "A gentle brushed serif with a relaxed, honest sans.",
    why: "Lora's soft curves feel calm and literary, and Karla's slightly hand-cut letters keep the page human. Neither shouts, which suits wellness and slow living.",
    feelings: ["calm", "natural", "warm"],
    industries: ["health", "nature"],
    palette: "wellness-retreat",
  },
  {
    slug: "trailhead",
    name: "Trailhead",
    heading: "oswald",
    body: "public-sans",
    headingWeight: 600,
    description: "Condensed, sturdy headlines with a strong, clear body.",
    why: "Oswald's condensed capitals have the look of trail signs and outdoor gear. Public Sans is just as sturdy, but wide enough to read in the rain on a phone.",
    feelings: ["bold", "energetic", "natural"],
    industries: ["nature", "community"],
    palette: "trailhead",
  },
  {
    slug: "town-hall",
    name: "Town hall",
    heading: "public-sans",
    body: "public-sans",
    headingWeight: 700,
    description: "One plain, official family for public services and forms.",
    why: "Public Sans was made for government websites: neutral, strong and very readable. One family keeps forms and notices consistent, so people focus on what they need to do.",
    feelings: ["trustworthy", "serious", "clean"],
    industries: ["community", "education"],
    palette: "town-hall",
  },
  {
    slug: "gilded",
    name: "Gilded",
    heading: "dm-serif-display",
    body: "dm-sans",
    headingWeight: 400,
    description: "A luxurious display serif with its geometric sans partner.",
    why: "DM Serif Display and DM Sans were drawn together, so their proportions agree. The serif's heavy contrast feels expensive, and the light sans keeps product details clean.",
    feelings: ["premium", "romantic", "bold"],
    industries: ["beauty", "food"],
    palette: "gilded",
  },
  {
    slug: "gallery-wall",
    name: "Gallery wall",
    heading: "syne",
    body: "inter",
    headingWeight: 700,
    description: "Eccentric, art-school headlines with a neutral body that steps back.",
    why: "Syne's letters widen as they get bolder, which makes headings feel like exhibition titles. A plain body like Inter gives the work, and the headings, room to stand out.",
    feelings: ["creative", "bold", "mysterious"],
    industries: ["creative", "beauty"],
    palette: "studio-pop",
  },
  {
    slug: "gig-poster",
    name: "Gig poster",
    heading: "bebas-neue",
    body: "work-sans",
    headingWeight: 400,
    description: "Tall, loud capitals over a hard-working sans.",
    why: "Bebas Neue is capitals only and very condensed: perfect for a few loud words. Work Sans has a large x-height and an honest grotesque build, so dates, prices and details stay easy.",
    feelings: ["bold", "energetic", "passionate"],
    industries: ["creative", "food", "community"],
    palette: "festival",
  },
  {
    slug: "kitchen-note",
    name: "Kitchen note",
    heading: "caveat",
    body: "nunito",
    headingWeight: 700,
    description: "Handwritten headlines with a soft, rounded body.",
    why: "Caveat looks like a quick note, which makes a neighborhood brand feel personal. It's kept to short headlines; Nunito's rounded ends carry the same warmth in readable text.",
    feelings: ["friendly", "warm", "playful"],
    industries: ["community", "food", "kids"],
    palette: "neighborhood",
  },
  {
    slug: "juice-bar",
    name: "Juice bar",
    heading: "pacifico",
    body: "outfit",
    headingWeight: 400,
    description: "A sunny brush script with a bright, geometric sans.",
    why: "Pacifico brings beach-sign fun to a logo or a short headline. Outfit is clean and modern, which stops the script from feeling dated and keeps menus readable.",
    feelings: ["playful", "fresh", "optimistic"],
    industries: ["food"],
    palette: "juice-bar",
  },
  {
    slug: "library",
    name: "Library",
    heading: "eb-garamond",
    body: "eb-garamond",
    headingWeight: 500,
    description: "One classical Garamond for books, archives and literary projects.",
    why: "Garamond has set books for five centuries; using it for everything makes a site feel like a well-made book. Its small x-height needs larger body text, around 20px.",
    feelings: ["timeless", "calm", "premium"],
    industries: ["education", "creative"],
    palette: "library",
  },
  {
    slug: "friendly-startup",
    name: "Friendly startup",
    heading: "poppins",
    body: "inter",
    headingWeight: 600,
    description: "Round geometric headlines with a compact, readable body.",
    why: "Poppins's circles feel open and welcoming, but its width is tiring in paragraphs. Inter is narrower and made for interfaces, so headlines smile and the product stays efficient.",
    feelings: ["friendly", "optimistic", "clean"],
    industries: ["tech", "education"],
    palette: "fresh-start",
  },
  {
    slug: "terminal",
    name: "Terminal",
    heading: "jetbrains-mono",
    body: "inter",
    headingWeight: 700,
    description: "Monospace headlines that say 'built for developers', with a sans to read.",
    why: "A monospace heading signals code at a glance. Monospace body text is slow to read, so Inter takes the paragraphs, and JetBrains Mono also suits code samples.",
    feelings: ["serious", "clean", "bold"],
    industries: ["tech"],
    palette: "night-shift",
  },
];

const BY_SLUG = new Map(PAIRINGS.map((pairing) => [pairing.slug, pairing]));

export const getPairing = (slug: string) => BY_SLUG.get(slug);

export function pairingFonts(pairing: Pairing): { heading: Typeface; body: Typeface } {
  return { heading: requireTypeface(pairing.heading), body: requireTypeface(pairing.body) };
}

/** Pairings that use this font, for its page. */
export const pairingsWith = (id: string) => PAIRINGS.filter((pairing) => pairing.heading === id || pairing.body === id);
