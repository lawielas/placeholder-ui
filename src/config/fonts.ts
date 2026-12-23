/**
 * Fonts you can preview in the studio, with the install steps the studio
 * shows for each. Components never load fonts themselves: they inherit your
 * app's font, so you install one font once and every component uses it.
 */

export type FontCategory = "sans" | "display" | "serif" | "mono" | "handwriting";

export type Font = {
  id: string;
  /** Family name, as Google Fonts names it. */
  name: string;
  category: FontCategory;
  /** The `family=` value for the Google Fonts CSS API (css2). */
  google: string;
  /** The next/font/google export. */
  nextImport: string;
  /** Extra options next/font needs (static fonts need a weight). */
  nextOptions?: string;
  /** The Fontsource package; variable fonts register "<Name> Variable". */
  fontsource: string;
  fontsourceFamily: string;
  /** Static fonts: one Fontsource import per weight (the bare import is Regular only). */
  fontsourceImports?: string[];
};

export const FONT_CATEGORIES: { id: FontCategory; label: string }[] = [
  { id: "sans", label: "Sans serif" },
  { id: "display", label: "Display" },
  { id: "serif", label: "Serif" },
  { id: "mono", label: "Monospace" },
  { id: "handwriting", label: "Handwriting" },
];

const variable = (id: string, name: string, category: FontCategory, google: string, nextImport: string): Font => ({
  id,
  name,
  category,
  google,
  nextImport,
  fontsource: `@fontsource-variable/${id}`,
  fontsourceFamily: `${name} Variable`,
});

/** A static (non-variable) font: next/font and Fontsource need each weight named. */
const fixed = (
  id: string,
  name: string,
  category: FontCategory,
  nextImport: string,
  weights: string[],
): Font => ({
  id,
  name,
  category,
  google:
    weights.length === 1 ? name.replace(/ /g, "+") : `${name.replace(/ /g, "+")}:wght@${weights.join(";")}`,
  nextImport,
  nextOptions: weights.length === 1 ? `weight: "${weights[0]}", ` : `weight: [${weights.map((w) => `"${w}"`).join(", ")}], `,
  fontsource: `@fontsource/${id}`,
  fontsourceFamily: name,
  ...(weights.length > 1 && { fontsourceImports: weights.map((weight) => `@fontsource/${id}/${weight}.css`) }),
});

export const FONTS: Font[] = [
  // Sans serif
  variable("inter", "Inter", "sans", "Inter:wght@100..900", "Inter"),
  variable("geist", "Geist", "sans", "Geist:wght@100..900", "Geist"),
  variable("manrope", "Manrope", "sans", "Manrope:wght@200..800", "Manrope"),
  fixed("poppins", "Poppins", "sans", "Poppins", ["400", "500", "600", "700"]),
  variable("nunito", "Nunito", "sans", "Nunito:wght@200..1000", "Nunito"),
  variable("dm-sans", "DM Sans", "sans", "DM+Sans:opsz,wght@9..40,100..1000", "DM_Sans"),
  variable("plus-jakarta-sans", "Plus Jakarta Sans", "sans", "Plus+Jakarta+Sans:wght@200..800", "Plus_Jakarta_Sans"),
  variable("work-sans", "Work Sans", "sans", "Work+Sans:wght@100..900", "Work_Sans"),
  variable("figtree", "Figtree", "sans", "Figtree:wght@300..900", "Figtree"),
  variable("outfit", "Outfit", "sans", "Outfit:wght@100..900", "Outfit"),
  variable("lexend", "Lexend", "sans", "Lexend:wght@100..900", "Lexend"),
  variable("public-sans", "Public Sans", "sans", "Public+Sans:wght@100..900", "Public_Sans"),
  variable("source-sans-3", "Source Sans 3", "sans", "Source+Sans+3:wght@200..900", "Source_Sans_3"),
  variable(
    "atkinson-hyperlegible-next",
    "Atkinson Hyperlegible Next",
    "sans",
    "Atkinson+Hyperlegible+Next:wght@200..800",
    "Atkinson_Hyperlegible_Next",
  ),
  variable("ibm-plex-sans", "IBM Plex Sans", "sans", "IBM+Plex+Sans:wght@100..700", "IBM_Plex_Sans"),
  variable("instrument-sans", "Instrument Sans", "sans", "Instrument+Sans:wght@400..700", "Instrument_Sans"),
  variable("rubik", "Rubik", "sans", "Rubik:wght@300..900", "Rubik"),
  variable("karla", "Karla", "sans", "Karla:wght@200..800", "Karla"),
  // Display
  variable("bricolage-grotesque", "Bricolage Grotesque", "display", "Bricolage+Grotesque:opsz,wght@12..96,200..800", "Bricolage_Grotesque"),
  variable("space-grotesk", "Space Grotesk", "display", "Space+Grotesk:wght@300..700", "Space_Grotesk"),
  variable("sora", "Sora", "display", "Sora:wght@100..800", "Sora"),
  variable("syne", "Syne", "display", "Syne:wght@400..800", "Syne"),
  variable("unbounded", "Unbounded", "display", "Unbounded:wght@200..900", "Unbounded"),
  variable("archivo", "Archivo", "display", "Archivo:wght@100..900", "Archivo"),
  fixed("bebas-neue", "Bebas Neue", "display", "Bebas_Neue", ["400"]),
  variable("oswald", "Oswald", "display", "Oswald:wght@200..700", "Oswald"),
  variable("fredoka", "Fredoka", "display", "Fredoka:wght@300..700", "Fredoka"),
  variable("quicksand", "Quicksand", "display", "Quicksand:wght@300..700", "Quicksand"),
  // Serif
  variable("fraunces", "Fraunces", "serif", "Fraunces:opsz,wght@9..144,100..900", "Fraunces"),
  {
    id: "instrument-serif",
    name: "Instrument Serif",
    category: "serif",
    google: "Instrument+Serif:ital@0;1",
    nextImport: "Instrument_Serif",
    nextOptions: 'weight: "400", ',
    fontsource: "@fontsource/instrument-serif",
    fontsourceFamily: "Instrument Serif",
  },
  variable("lora", "Lora", "serif", "Lora:wght@400..700", "Lora"),
  variable("playfair-display", "Playfair Display", "serif", "Playfair+Display:wght@400..900", "Playfair_Display"),
  variable("merriweather", "Merriweather", "serif", "Merriweather:wght@300..900", "Merriweather"),
  variable("source-serif-4", "Source Serif 4", "serif", "Source+Serif+4:opsz,wght@8..60,200..900", "Source_Serif_4"),
  variable("libre-baskerville", "Libre Baskerville", "serif", "Libre+Baskerville:wght@400..700", "Libre_Baskerville"),
  fixed("dm-serif-display", "DM Serif Display", "serif", "DM_Serif_Display", ["400"]),
  variable("eb-garamond", "EB Garamond", "serif", "EB+Garamond:wght@400..800", "EB_Garamond"),
  variable("newsreader", "Newsreader", "serif", "Newsreader:opsz,wght@6..72,200..800", "Newsreader"),
  fixed("young-serif", "Young Serif", "serif", "Young_Serif", ["400"]),
  variable("roboto-slab", "Roboto Slab", "serif", "Roboto+Slab:wght@100..900", "Roboto_Slab"),
  // Monospace
  variable("jetbrains-mono", "JetBrains Mono", "mono", "JetBrains+Mono:wght@100..800", "JetBrains_Mono"),
  variable("geist-mono", "Geist Mono", "mono", "Geist+Mono:wght@100..900", "Geist_Mono"),
  fixed("ibm-plex-mono", "IBM Plex Mono", "mono", "IBM_Plex_Mono", ["400", "500", "600", "700"]),
  variable("fira-code", "Fira Code", "mono", "Fira+Code:wght@300..700", "Fira_Code"),
  fixed("space-mono", "Space Mono", "mono", "Space_Mono", ["400", "700"]),
  // Handwriting
  variable("caveat", "Caveat", "handwriting", "Caveat:wght@400..700", "Caveat"),
  variable("dancing-script", "Dancing Script", "handwriting", "Dancing+Script:wght@400..700", "Dancing_Script"),
  fixed("pacifico", "Pacifico", "handwriting", "Pacifico", ["400"]),
];

const FALLBACKS: Record<FontCategory, string> = {
  sans: "ui-sans-serif, system-ui, sans-serif",
  display: "ui-sans-serif, system-ui, sans-serif",
  serif: "ui-serif, Georgia, serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
  handwriting: "cursive",
};

/** Look a font up by id (allowlist): anything else is "your app's font". */
export function getFont(id: string | null | undefined): Font | null {
  return FONTS.find((font) => font.id === id) ?? null;
}

/** The Google Fonts stylesheet for one font (used by the studio preview). */
export function googleFontsUrl(font: Font) {
  return `https://fonts.googleapis.com/css2?family=${font.google}&display=swap`;
}

/** The generic fallback stack for a category. */
export function fontFallback(category: FontCategory) {
  return FALLBACKS[category];
}

/** CSS font-family value with a fallback stack. */
export function fontStack(font: Font, family = font.name) {
  return `"${family}", ${FALLBACKS[font.category]}`;
}

export type FontSetup = "next" | "vite" | "html";

export const FONT_SETUPS: { id: FontSetup; label: string; file: string }[] = [
  { id: "next", label: "Next.js", file: "app/layout.tsx" },
  { id: "vite", label: "Vite / React", file: "setup" },
  { id: "html", label: "HTML link", file: "index.html" },
];

/** Step-by-step install code for one font and one kind of project. */
export function fontInstallCode(font: Font, setup: FontSetup): string {
  if (setup === "next") {
    return `// app/layout.tsx
// next/font downloads ${font.name} when you build and serves it from your
// own site: no requests to Google from your visitors, and no layout shift.
import { ${font.nextImport} } from "next/font/google";

const font = ${font.nextImport}({ ${font.nextOptions ?? ""}subsets: ["latin"], display: "swap" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.className}>
      <body>{children}</body>
    </html>
  );
}
`;
  }

  if (setup === "vite") {
    return `# 1. Install. Fontsource bundles the font files with your app (self-hosted).
npm install ${font.fontsource}

// 2. src/main.tsx: load it once
${(font.fontsourceImports ?? [font.fontsource]).map((path) => `import "${path}";`).join("\n")}

/* 3. src/index.css: use it everywhere (also sets Tailwind's font-sans) */
@theme {
  --font-sans: ${fontStack(font, font.fontsourceFamily)};
}

body {
  font-family: var(--font-sans);
}
`;
  }

  return `<!-- index.html, inside <head>. The quickest setup, but each visit sends
     your visitor's IP address to Google (a German court found this breaches
     the GDPR). Prefer the Next.js or Vite setup, which self-host the font. -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="${googleFontsUrl(font)}" rel="stylesheet" />

<style>
  body {
    font-family: ${fontStack(font)};
  }
</style>
`;
}

const HEADINGS = "h1, h2, h3, h4, h5, h6";

/**
 * Install steps for a heading font and a body font. The same font twice is
 * one font (fontInstallCode). With no body font, only headings change and
 * the rest keeps your app's font.
 */
export function pairInstallCode(heading: Font, body: Font | null, setup: FontSetup): string {
  if (body && heading.id === body.id) return fontInstallCode(body, setup);
  const fonts = body ? [heading, body] : [heading];

  if (setup === "next") {
    const imports = [...new Set(fonts.map((font) => font.nextImport))].sort().join(", ");
    const load = (font: Font, name: string) =>
      `const ${name} = ${font.nextImport}({ ${font.nextOptions ?? ""}subsets: ["latin"], display: "swap", variable: "--font-${name}" });`;
    return `// app/layout.tsx
// next/font downloads ${body ? "both fonts" : heading.name} when you build and serves ${body ? "them" : "it"} from your
// own site: no requests to Google from your visitors, and no layout shift.
import { ${imports} } from "next/font/google";
import "./globals.css";

${load(heading, "heading")}
${body ? `${load(body, "body")}\n` : ""}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={${body ? "`${heading.variable} ${body.variable}`" : "heading.variable"}}>
      <body>{children}</body>
    </html>
  );
}

/* app/globals.css: ${body ? "the body font everywhere, " : ""}the heading font on headings */
${body ? `body {\n  font-family: var(--font-body), ${FALLBACKS[body.category]};\n}\n\n` : ""}${HEADINGS} {
  font-family: var(--font-heading), ${FALLBACKS[heading.category]};
}
`;
  }

  if (setup === "vite") {
    const imports = fonts.flatMap((font) => font.fontsourceImports ?? [font.fontsource]);
    return `# 1. Install. Fontsource bundles the font files with your app (self-hosted).
npm install ${fonts.map((font) => font.fontsource).join(" ")}

// 2. src/main.tsx: load ${body ? "them" : "it"} once
${imports.map((path) => `import "${path}";`).join("\n")}

/* 3. src/index.css: ${body ? "the body font everywhere (also Tailwind's font-sans),\n   " : ""}the heading font on headings (and Tailwind's font-heading) */
@theme {
${body ? `  --font-sans: ${fontStack(body, body.fontsourceFamily)};\n` : ""}  --font-heading: ${fontStack(heading, heading.fontsourceFamily)};
}
${body ? "\nbody {\n  font-family: var(--font-sans);\n}\n" : ""}
${HEADINGS} {
  font-family: var(--font-heading);
}
`;
  }

  return `<!-- index.html, inside <head>. The quickest setup, but each visit sends
     your visitor's IP address to Google (a German court found this breaches
     the GDPR). Prefer the Next.js or Vite setup, which self-host the fonts. -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?${fonts.map((font) => `family=${font.google}`).join("&")}&display=swap" rel="stylesheet" />

<style>
${body ? `  body {\n    font-family: ${fontStack(body)};\n  }\n\n` : ""}  ${HEADINGS} {
    font-family: ${fontStack(heading)};
  }
</style>
`;
}
