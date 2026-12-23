import type { Feeling, Industry } from "@/colors/types";
import { FONTS, type Font } from "@/config/fonts";

/**
 * The typeface registry: guidance for every font in src/config/fonts.ts,
 * curated by hand, no AI. It shares the color registry's feelings and
 * industries, so pairings and palettes can be matched.
 * src/fonts/fonts.test.ts checks every entry.
 */

/** What a typeface can be trusted with. */
export type FontRole = "heading" | "body" | "code";

export const FONT_ROLES: { id: FontRole; label: string; hint: string }[] = [
  { id: "heading", label: "Headings", hint: "Titles, hero lines and short labels" },
  { id: "body", label: "Body text", hint: "Paragraphs and interface text you read at 14–18px" },
  { id: "code", label: "Code", hint: "Code, numbers in tables and tabular data" },
];

export interface TypefaceInfo {
  /** A font id from src/config/fonts.ts. */
  id: string;
  /** One sentence: what it looks like. */
  summary: string;
  /** How it comes across, and why. */
  personality: string;
  feelings: Feeling[];
  roles: FontRole[];
  goodFor: Industry[];
  /** How it reads at small sizes and in long text. */
  readability: string;
  /** Where it's the wrong choice. */
  avoid: string;
  /** Font ids with a similar job, for "try instead". */
  similar: string[];
}

export type Typeface = Font & TypefaceInfo;

const INFO: TypefaceInfo[] = [
  // Sans serif
  {
    id: "inter",
    summary: "A neutral sans drawn for screens, with tall lowercase letters and open shapes.",
    personality: "Calm and capable. It doesn't draw attention, so the content and the colors do the talking.",
    feelings: ["clean", "trustworthy", "serious"],
    roles: ["heading", "body"],
    goodFor: ["tech", "finance", "health", "education"],
    readability: "Excellent at 13–16px in interfaces. Turn on tabular numbers for tables and prices.",
    avoid: "When you want a voice of your own: it's on so many products that it reads as the default.",
    similar: ["geist", "public-sans", "ibm-plex-sans"],
  },
  {
    id: "geist",
    summary: "A crisp, slightly geometric sans with compact proportions and simple shapes.",
    personality: "Precise and modern, with a developer-tool feel.",
    feelings: ["clean", "serious", "bold"],
    roles: ["heading", "body"],
    goodFor: ["tech", "finance"],
    readability: "Very good in interfaces at 14–16px. A little tight for long articles; add line height.",
    avoid: "Warm, homely or handmade brands, where it can feel cold.",
    similar: ["inter", "instrument-sans", "manrope"],
  },
  {
    id: "manrope",
    summary: "A semi-condensed sans that mixes round geometric letters with a grotesque's rhythm.",
    personality: "Modern and composed, a little more character than Inter without being loud.",
    feelings: ["clean", "trustworthy", "fresh"],
    roles: ["heading", "body"],
    goodFor: ["finance", "tech", "health"],
    readability: "Good at 15px and up. Its light weights get thin on small text, so stay at 400 or heavier.",
    avoid: "Playful brands for children, where it feels too businesslike.",
    similar: ["plus-jakarta-sans", "outfit", "inter"],
  },
  {
    id: "poppins",
    summary: "A geometric sans built from near-perfect circles, with a wide, even stance.",
    personality: "Friendly and confident: approachable without being childish.",
    feelings: ["friendly", "optimistic", "clean"],
    roles: ["heading", "body"],
    goodFor: ["tech", "education", "food", "community"],
    readability: "Clear for short text. Its wide letters make long paragraphs tiring; pair it with a narrower body font.",
    avoid: "Dense dashboards and long articles, where its width costs space and pace.",
    similar: ["outfit", "figtree", "plus-jakarta-sans"],
  },
  {
    id: "nunito",
    summary: "A balanced sans with rounded stroke ends that soften every letter.",
    personality: "Soft, kind and easygoing, without looking like a toy.",
    feelings: ["friendly", "playful", "warm"],
    roles: ["heading", "body"],
    goodFor: ["kids", "education", "health", "community"],
    readability: "Comfortable at 16px and up. The rounding blurs a little at very small sizes.",
    avoid: "Finance, law or anything that has to feel strict.",
    similar: ["quicksand", "fredoka", "rubik"],
  },
  {
    id: "dm-sans",
    summary: "A low-contrast geometric sans with an optical size axis, tuned for small text.",
    personality: "Light, modern and tidy, with a hint of warmth.",
    feelings: ["clean", "fresh", "friendly"],
    roles: ["heading", "body"],
    goodFor: ["tech", "beauty", "creative", "health"],
    readability: "Very good at 14–18px thanks to its optical sizes.",
    avoid: "Very formal or traditional brands.",
    similar: ["figtree", "plus-jakarta-sans", "outfit"],
  },
  {
    id: "plus-jakarta-sans",
    summary: "A geometric sans with open letters and a slightly condensed, upright feel.",
    personality: "Polished and optimistic: the look of a friendly modern product.",
    feelings: ["optimistic", "clean", "friendly"],
    roles: ["heading", "body"],
    goodFor: ["tech", "finance", "education"],
    readability: "Good at 15px and up; its lowercase is a little small, so don't go below 14px.",
    avoid: "Heritage brands that want history and craft.",
    similar: ["manrope", "dm-sans", "figtree"],
  },
  {
    id: "work-sans",
    summary: "A grotesque sans with a large x-height, drawn for medium sizes on screen.",
    personality: "Straightforward and hard-working, a little old-school in a good way.",
    feelings: ["friendly", "clean", "warm"],
    roles: ["heading", "body"],
    goodFor: ["food", "community", "creative", "education"],
    readability: "Very good at 15–18px. Its widest weights are better for headings.",
    avoid: "Luxury brands, where it feels too plain.",
    similar: ["karla", "public-sans", "rubik"],
  },
  {
    id: "figtree",
    summary: "A clean geometric sans with friendly curves and generous spacing.",
    personality: "Upbeat and clear, easy to like on first sight.",
    feelings: ["friendly", "fresh", "optimistic"],
    roles: ["heading", "body"],
    goodFor: ["tech", "food", "health", "community"],
    readability: "Very good at 14–18px. Clear letter shapes help people who read slowly.",
    avoid: "Brands that need gravity, like law or banking, unless paired with a serif.",
    similar: ["dm-sans", "outfit", "poppins"],
  },
  {
    id: "outfit",
    summary: "A geometric sans with a wide range of weights, from hairline to black.",
    personality: "Modern and bright, with a fashionable, clean edge.",
    feelings: ["fresh", "clean", "optimistic"],
    roles: ["heading", "body"],
    goodFor: ["tech", "beauty", "food"],
    readability: "Good for interface text at 15px and up; geometric letters make long reading slower.",
    avoid: "Long-form writing like documentation or articles.",
    similar: ["poppins", "figtree", "sora"],
  },
  {
    id: "lexend",
    summary: "A sans designed to reduce visual stress, with wide spacing and simple letters.",
    personality: "Patient and clear: it's built for people to read easily.",
    feelings: ["friendly", "calm", "clean"],
    roles: ["heading", "body"],
    goodFor: ["education", "health", "community", "kids"],
    readability: "Excellent. Research by its creators found reading fluency improved for many readers. Keep the default spacing.",
    avoid: "Dense data tables, where its width spreads numbers out.",
    similar: ["atkinson-hyperlegible-next", "figtree", "public-sans"],
  },
  {
    id: "public-sans",
    summary: "A strong, neutral sans made for the U.S. government's design system.",
    personality: "Official without being stiff; it says 'this is a public service'.",
    feelings: ["trustworthy", "serious", "clean"],
    roles: ["heading", "body"],
    goodFor: ["community", "education", "health", "finance"],
    readability: "Excellent at 15–18px, with sturdy letters that hold up on low-quality screens.",
    avoid: "Playful or fashion brands, where it feels too institutional.",
    similar: ["inter", "source-sans-3", "ibm-plex-sans"],
  },
  {
    id: "source-sans-3",
    summary: "Adobe's first open-source sans: a humanist design with gentle, readable letters.",
    personality: "Quietly human, clear and professional.",
    feelings: ["trustworthy", "calm", "clean"],
    roles: ["heading", "body"],
    goodFor: ["education", "finance", "health", "community"],
    readability: "Excellent for long text at 16–18px. It's a little narrow, so it fits plenty on a line.",
    avoid: "Bold, loud brands; it's built to stay out of the way.",
    similar: ["public-sans", "karla", "ibm-plex-sans"],
  },
  {
    id: "atkinson-hyperlegible-next",
    summary: "From the Braille Institute: letters drawn so similar ones (I, l, 1; O, 0) can't be confused.",
    personality: "Caring and practical: legibility is the whole point.",
    feelings: ["trustworthy", "friendly", "calm"],
    roles: ["heading", "body"],
    goodFor: ["health", "education", "community"],
    readability: "Outstanding for low-vision readers and small text. The best choice when accessibility comes first.",
    avoid: "Luxury and fashion, where its quirky distinctions read as unrefined.",
    similar: ["lexend", "public-sans", "source-sans-3"],
  },
  {
    id: "ibm-plex-sans",
    summary: "IBM's corporate sans: a grotesque with engineered details and straight cuts.",
    personality: "Engineered, rational and a little industrial.",
    feelings: ["serious", "trustworthy", "clean"],
    roles: ["heading", "body"],
    goodFor: ["tech", "finance", "education"],
    readability: "Very good at 14–18px. Pairs with Plex Mono for code and Plex Serif for long text.",
    avoid: "Soft, warm or playful brands.",
    similar: ["inter", "public-sans", "geist"],
  },
  {
    id: "instrument-sans",
    summary: "A neo-grotesque with a width axis, from narrow to normal, and tight, precise curves.",
    personality: "Refined and editorial, a designer's sans.",
    feelings: ["clean", "premium", "creative"],
    roles: ["heading", "body"],
    goodFor: ["creative", "beauty", "tech"],
    readability: "Good at 15px and up. Use the normal width for body; narrow widths are for headings.",
    avoid: "Children's products and anything that should feel soft.",
    similar: ["geist", "inter", "dm-sans"],
  },
  {
    id: "rubik",
    summary: "A sans with slightly rounded corners and a sturdy, chunky build.",
    personality: "Warm and solid, playful when bold, practical when regular.",
    feelings: ["friendly", "playful", "bold"],
    roles: ["heading", "body"],
    goodFor: ["kids", "food", "tech", "community"],
    readability: "Good at 15–18px. Heavy weights are best kept to headings.",
    avoid: "Premium, minimal brands where its chunkiness feels heavy.",
    similar: ["nunito", "work-sans", "fredoka"],
  },
  {
    id: "karla",
    summary: "A grotesque sans with a quirky, slightly hand-cut character.",
    personality: "Casual and honest, with a bit of indie charm.",
    feelings: ["friendly", "natural", "warm"],
    roles: ["heading", "body"],
    goodFor: ["nature", "food", "creative", "community"],
    readability: "Very good at 15–18px. A reliable body for a characterful heading font.",
    avoid: "Corporate brands that want to look polished.",
    similar: ["work-sans", "source-sans-3", "rubik"],
  },
  // Display
  {
    id: "bricolage-grotesque",
    summary: "A grotesque with ink traps and a big optical size range: tight and quirky when large.",
    personality: "Confident and crafty, with a French-poster attitude.",
    feelings: ["creative", "bold", "energetic"],
    roles: ["heading"],
    goodFor: ["tech", "creative", "food"],
    readability: "Made for headings. It works for short body text at 16px+, but a calmer sans reads better.",
    avoid: "Conservative brands, and long paragraphs.",
    similar: ["space-grotesk", "syne", "archivo"],
  },
  {
    id: "space-grotesk",
    summary: "A sans with monospace roots: odd, mechanical curves and squarish details.",
    personality: "Techy and a little rebellious, with a sci-fi edge.",
    feelings: ["creative", "bold", "energetic"],
    roles: ["heading"],
    goodFor: ["tech", "creative"],
    readability: "Best for headings and labels. Its unusual letters slow down long reading.",
    avoid: "Healthcare, kids and traditional brands.",
    similar: ["sora", "bricolage-grotesque", "space-mono"],
  },
  {
    id: "sora",
    summary: "A geometric sans with wide letters and a smooth, futuristic look.",
    personality: "Forward-looking and digital, popular in crypto and fintech.",
    feelings: ["bold", "fresh", "energetic"],
    roles: ["heading", "body"],
    goodFor: ["tech", "finance"],
    readability: "Good for headings and short text. Wide letters make long paragraphs slow.",
    avoid: "Warm, crafted or heritage brands.",
    similar: ["outfit", "space-grotesk", "unbounded"],
  },
  {
    id: "syne",
    summary: "An eccentric display face whose letters stretch wider as the weight grows.",
    personality: "Artsy and avant-garde, made for galleries and studios.",
    feelings: ["creative", "bold", "mysterious"],
    roles: ["heading"],
    goodFor: ["creative", "beauty"],
    readability: "Headings only. The bold weights become very wide; keep titles short.",
    avoid: "Anything that should feel calm or institutional.",
    similar: ["unbounded", "bricolage-grotesque", "space-grotesk"],
  },
  {
    id: "unbounded",
    summary: "A very wide, rounded display sans with a lot of presence.",
    personality: "Loud and fun, with a streetwear and gaming energy.",
    feelings: ["bold", "playful", "energetic"],
    roles: ["heading"],
    goodFor: ["creative", "kids", "tech"],
    readability: "Headings only, and short ones: its width fills a line fast.",
    avoid: "Serious services and long titles.",
    similar: ["syne", "sora", "fredoka"],
  },
  {
    id: "archivo",
    summary: "A grotesque with a wide width axis, from condensed to expanded.",
    personality: "Strong and industrial, at home on posters and news.",
    feelings: ["bold", "serious", "energetic"],
    roles: ["heading", "body"],
    goodFor: ["community", "nature", "creative"],
    readability: "Normal width reads well at 15–18px; condensed widths are for headlines.",
    avoid: "Delicate, luxury or romantic brands.",
    similar: ["oswald", "work-sans", "bricolage-grotesque"],
  },
  {
    id: "bebas-neue",
    summary: "A tall, condensed, all-caps display face.",
    personality: "Loud and punchy, like a gig poster or a stadium sign.",
    feelings: ["bold", "energetic", "passionate"],
    roles: ["heading"],
    goodFor: ["food", "creative", "community"],
    readability: "Headings only: it has no lowercase, and capitals are slower to read. Keep it to a few words.",
    avoid: "Any body text, buttons with long labels, and calm brands.",
    similar: ["oswald", "archivo", "unbounded"],
  },
  {
    id: "oswald",
    summary: "A condensed gothic sans, a modern take on classic newspaper headline type.",
    personality: "Sturdy and outdoorsy, with sporty confidence.",
    feelings: ["bold", "energetic", "serious"],
    roles: ["heading"],
    goodFor: ["nature", "community", "food"],
    readability: "Headings and short labels. Condensed letters are hard work in paragraphs.",
    avoid: "Body text and soft, gentle brands.",
    similar: ["bebas-neue", "archivo", "roboto-slab"],
  },
  {
    id: "fredoka",
    summary: "A round, bubbly sans with soft, thick strokes.",
    personality: "Cheerful and cuddly; it smiles at you.",
    feelings: ["playful", "friendly", "optimistic"],
    roles: ["heading"],
    goodFor: ["kids", "food", "education"],
    readability: "Headings and short labels. Pair it with a calmer rounded body like Nunito.",
    avoid: "Finance, law and anything adults must take seriously.",
    similar: ["nunito", "quicksand", "rubik"],
  },
  {
    id: "quicksand",
    summary: "A light, rounded geometric sans with thin, even strokes.",
    personality: "Gentle and airy, a little dreamy.",
    feelings: ["calm", "friendly", "fresh"],
    roles: ["heading"],
    goodFor: ["health", "beauty", "kids"],
    readability: "Headings at 500 weight and up. Its thin strokes and small x-height make body text faint.",
    avoid: "Body text, and low-contrast color schemes where it fades away.",
    similar: ["nunito", "fredoka", "outfit"],
  },
  // Serif
  {
    id: "fraunces",
    summary: "A soft, 'wonky' old-style serif with a big optical size range and a softness axis.",
    personality: "Warm, quirky and homemade, like a bakery or a cookbook.",
    feelings: ["warm", "cozy", "creative"],
    roles: ["heading"],
    goodFor: ["food", "creative", "nature"],
    readability: "Lovely for headings. Small optical sizes work for short body text, but a sans reads easier.",
    avoid: "Tech and finance products that need to feel precise.",
    similar: ["young-serif", "lora", "dm-serif-display"],
  },
  {
    id: "instrument-serif",
    summary: "A condensed, high-contrast serif with a single regular weight and an italic.",
    personality: "Elegant and editorial, with fashion-magazine poise.",
    feelings: ["premium", "romantic", "timeless"],
    roles: ["heading"],
    goodFor: ["beauty", "creative"],
    readability: "Headings only, large. It has one weight, and its thin strokes break up at small sizes.",
    avoid: "Body text, and buttons or labels below 24px.",
    similar: ["playfair-display", "dm-serif-display", "newsreader"],
  },
  {
    id: "lora",
    summary: "A contemporary serif with brushed curves, balanced for reading on screen.",
    personality: "Literary and calm, with a gentle, handwritten warmth.",
    feelings: ["calm", "timeless", "warm"],
    roles: ["heading", "body"],
    goodFor: ["education", "nature", "health", "creative"],
    readability: "Very good for long text at 17–19px.",
    avoid: "Dense interfaces and data, where a sans is clearer.",
    similar: ["source-serif-4", "merriweather", "newsreader"],
  },
  {
    id: "playfair-display",
    summary: "A high-contrast transitional serif with sharp, delicate details.",
    personality: "Glamorous and classic, a fashion-and-hospitality favorite.",
    feelings: ["premium", "timeless", "romantic"],
    roles: ["heading"],
    goodFor: ["beauty", "food", "creative"],
    readability: "Headings at 24px and up. Its hairlines vanish at small sizes, so pair it with a sans body.",
    avoid: "Body text, and tech products, where it can feel dated.",
    similar: ["dm-serif-display", "instrument-serif", "libre-baskerville"],
  },
  {
    id: "merriweather",
    summary: "A sturdy serif with a large x-height, drawn for reading on screens.",
    personality: "Dependable and bookish, steady rather than fancy.",
    feelings: ["trustworthy", "timeless", "serious"],
    roles: ["heading", "body"],
    goodFor: ["education", "community", "finance"],
    readability: "Excellent for long text at 16–18px; it's wide, so lines hold fewer words.",
    avoid: "Light, airy or fashionable brands, where it feels heavy.",
    similar: ["source-serif-4", "lora", "roboto-slab"],
  },
  {
    id: "source-serif-4",
    summary: "Adobe's transitional serif with optical sizes, a partner to Source Sans.",
    personality: "Authoritative and composed, like a good newspaper.",
    feelings: ["trustworthy", "serious", "timeless"],
    roles: ["heading", "body"],
    goodFor: ["finance", "education", "community", "health"],
    readability: "Excellent for long reading at 17–19px; optical sizes keep small text sturdy.",
    avoid: "Playful or kids' brands.",
    similar: ["merriweather", "newsreader", "lora"],
  },
  {
    id: "libre-baskerville",
    summary: "A Baskerville revival with a tall x-height and wide letters for screens.",
    personality: "Classic and learned, with a British-book feel.",
    feelings: ["timeless", "trustworthy", "premium"],
    roles: ["heading", "body"],
    goodFor: ["education", "finance", "creative"],
    readability: "Good for body text at 16–18px; its width needs a comfortable measure.",
    avoid: "Modern tech products and dense interfaces.",
    similar: ["eb-garamond", "source-serif-4", "playfair-display"],
  },
  {
    id: "dm-serif-display",
    summary: "A high-contrast display serif with heavy strokes and soft ball terminals.",
    personality: "Luxurious and confident, with editorial flair.",
    feelings: ["premium", "bold", "romantic"],
    roles: ["heading"],
    goodFor: ["beauty", "food", "creative"],
    readability: "Headings only. It's one weight; pair it with DM Sans for everything else.",
    avoid: "Body text and small labels.",
    similar: ["playfair-display", "instrument-serif", "young-serif"],
  },
  {
    id: "eb-garamond",
    summary: "A revival of Claude Garamond's 16th-century type: small, elegant and calligraphic.",
    personality: "Bookish and timeless, with old-world grace.",
    feelings: ["timeless", "premium", "calm"],
    roles: ["heading", "body"],
    goodFor: ["education", "creative", "beauty"],
    readability: "Its small x-height needs a bigger size: 19–21px for body text.",
    avoid: "Interfaces with small text, and anything that must feel modern.",
    similar: ["libre-baskerville", "lora", "newsreader"],
  },
  {
    id: "newsreader",
    summary: "A serif made for news reading, with optical sizes from captions to headlines.",
    personality: "Thoughtful and editorial, like a long read on a Sunday.",
    feelings: ["timeless", "calm", "trustworthy"],
    roles: ["heading", "body"],
    goodFor: ["education", "creative", "community"],
    readability: "Excellent for long text at 17–20px.",
    avoid: "Children's products and dense dashboards.",
    similar: ["source-serif-4", "lora", "merriweather"],
  },
  {
    id: "young-serif",
    summary: "A heavy, soft old-style serif with a single bold-ish weight.",
    personality: "Retro and warm, like a vintage label or a cafe menu.",
    feelings: ["warm", "cozy", "friendly"],
    roles: ["heading"],
    goodFor: ["food", "nature", "creative"],
    readability: "Headings only: it has one weight. Pair it with a light sans body.",
    avoid: "Corporate and tech brands.",
    similar: ["fraunces", "dm-serif-display", "roboto-slab"],
  },
  {
    id: "roboto-slab",
    summary: "A slab serif with blocky serifs and the friendly rhythm of Roboto.",
    personality: "Sturdy and practical, like a workshop sign.",
    feelings: ["serious", "bold", "trustworthy"],
    roles: ["heading", "body"],
    goodFor: ["education", "nature", "community"],
    readability: "Good at 16–18px for short passages. Slabs get heavy in long text.",
    avoid: "Delicate, premium or romantic brands.",
    similar: ["merriweather", "archivo", "oswald"],
  },
  // Monospace
  {
    id: "jetbrains-mono",
    summary: "A monospace with a tall x-height and code ligatures, drawn for long coding sessions.",
    personality: "Practical and technical, the look of a modern editor.",
    feelings: ["serious", "clean"],
    roles: ["heading", "code"],
    goodFor: ["tech"],
    readability: "Excellent for code at 13–15px. Use it for short headings only.",
    avoid: "Body text: fixed widths make paragraphs slow to read.",
    similar: ["geist-mono", "fira-code", "ibm-plex-mono"],
  },
  {
    id: "geist-mono",
    summary: "The monospace partner of Geist, with the same simple shapes.",
    personality: "Precise and minimal, like the rest of the Geist family.",
    feelings: ["clean", "serious"],
    roles: ["heading", "code"],
    goodFor: ["tech"],
    readability: "Very good for code and numbers at 13–15px.",
    avoid: "Body text and warm, friendly brands.",
    similar: ["jetbrains-mono", "ibm-plex-mono", "fira-code"],
  },
  {
    id: "ibm-plex-mono",
    summary: "The monospace in the Plex family, with an italic that's almost handwritten.",
    personality: "Engineered, with a touch of typewriter charm.",
    feelings: ["serious", "creative"],
    roles: ["heading", "code"],
    goodFor: ["tech", "creative"],
    readability: "Very good for code at 13–15px.",
    avoid: "Body text: fixed widths make paragraphs slow to read.",
    similar: ["jetbrains-mono", "space-mono", "geist-mono"],
  },
  {
    id: "fira-code",
    summary: "Built on Mozilla's Fira Mono, with programming ligatures for symbols like => and !=.",
    personality: "Friendly for a monospace, a long-time developer favorite.",
    feelings: ["clean", "friendly"],
    roles: ["code"],
    goodFor: ["tech"],
    readability: "Excellent for code. Ligatures are a matter of taste; you can turn them off with CSS.",
    avoid: "Headings and body text.",
    similar: ["jetbrains-mono", "geist-mono", "ibm-plex-mono"],
  },
  {
    id: "space-mono",
    summary: "A retro-futuristic monospace with geometric, display-style letters.",
    personality: "Quirky and nostalgic, like a 1970s terminal.",
    feelings: ["creative", "bold", "mysterious"],
    roles: ["heading", "code"],
    goodFor: ["creative", "tech"],
    readability: "Headings and short labels; for long code, JetBrains Mono is easier.",
    avoid: "Body text and serious services.",
    similar: ["space-grotesk", "ibm-plex-mono", "jetbrains-mono"],
  },
  // Handwriting
  {
    id: "caveat",
    summary: "A casual handwriting font that looks like quick notes with a marker.",
    personality: "Personal and informal, like a note on the fridge.",
    feelings: ["friendly", "playful", "warm"],
    roles: ["heading"],
    goodFor: ["food", "kids", "community"],
    readability: "Short accents only, at 24px and up: a word or a short line.",
    avoid: "Body text, buttons and forms.",
    similar: ["dancing-script", "pacifico"],
  },
  {
    id: "dancing-script",
    summary: "A lively, bouncing script with connected letters.",
    personality: "Romantic and festive, like a wedding invitation.",
    feelings: ["romantic", "playful", "warm"],
    roles: ["heading"],
    goodFor: ["beauty", "food"],
    readability: "Short accents at 28px and up. Connected letters are hard to read in long lines.",
    avoid: "Body text, interface labels, and all-caps (scripts can't do capitals well).",
    similar: ["pacifico", "caveat"],
  },
  {
    id: "pacifico",
    summary: "A thick, surf-style brush script from 1950s American signage.",
    personality: "Sunny, nostalgic and fun.",
    feelings: ["playful", "warm", "optimistic"],
    roles: ["heading"],
    goodFor: ["food", "kids"],
    readability: "Logos and a word or two at 28px and up.",
    avoid: "Body text, and serious or premium brands.",
    similar: ["dancing-script", "caveat"],
  },
];

const BY_ID = new Map(INFO.map((info) => [info.id, info]));

/** Every font with its guidance, in the order of src/config/fonts.ts. */
export const TYPEFACES: Typeface[] = FONTS.flatMap((font) => {
  const info = BY_ID.get(font.id);
  return info ? [{ ...font, ...info }] : [];
});

export const getTypeface = (id: string) => TYPEFACES.find((typeface) => typeface.id === id);

export function requireTypeface(id: string): Typeface {
  const typeface = getTypeface(id);
  if (!typeface) throw new Error(`Unknown typeface: ${id}`);
  return typeface;
}

/** Ids that have guidance; tests check this covers every font. */
export const TYPEFACE_INFO_IDS = INFO.map((info) => info.id);

/** The weights a font ships, for specimens (variable fonts: every hundred in range). */
export function fontWeights(font: Font): number[] {
  const range = font.google.match(/wght@(?:[\d.]+,)?(\d+)\.\.(\d+)/);
  if (range) {
    const [min, max] = [Number(range[1]), Number(range[2])];
    return [100, 200, 300, 400, 500, 600, 700, 800, 900].filter((weight) => weight >= min && weight <= Math.min(max, 900));
  }
  const list = font.google.match(/wght@([\d;]+)/);
  return list ? list[1].split(";").map(Number) : [400];
}
