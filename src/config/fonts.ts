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

export const FONTS: Font[] = [
  variable("inter", "Inter", "sans", "Inter:wght@100..900", "Inter"),
  variable("geist", "Geist", "sans", "Geist:wght@100..900", "Geist"),
  variable("manrope", "Manrope", "sans", "Manrope:wght@200..800", "Manrope"),
  {
    id: "poppins",
    name: "Poppins",
    category: "sans",
    google: "Poppins:wght@400;500;600;700",
    nextImport: "Poppins",
    nextOptions: 'weight: ["400", "500", "600", "700"], ',
    fontsource: "@fontsource/poppins",
    fontsourceFamily: "Poppins",
    fontsourceImports: ["400", "500", "600", "700"].map((weight) => `@fontsource/poppins/${weight}.css`),
  },
  variable("nunito", "Nunito", "sans", "Nunito:wght@200..1000", "Nunito"),
  variable("dm-sans", "DM Sans", "sans", "DM+Sans:opsz,wght@9..40,100..1000", "DM_Sans"),
  variable("plus-jakarta-sans", "Plus Jakarta Sans", "sans", "Plus+Jakarta+Sans:wght@200..800", "Plus_Jakarta_Sans"),
  variable("bricolage-grotesque", "Bricolage Grotesque", "display", "Bricolage+Grotesque:opsz,wght@12..96,200..800", "Bricolage_Grotesque"),
  variable("space-grotesk", "Space Grotesk", "display", "Space+Grotesk:wght@300..700", "Space_Grotesk"),
  variable("sora", "Sora", "display", "Sora:wght@100..800", "Sora"),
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
  variable("jetbrains-mono", "JetBrains Mono", "mono", "JetBrains+Mono:wght@100..800", "JetBrains_Mono"),
  variable("geist-mono", "Geist Mono", "mono", "Geist+Mono:wght@100..900", "Geist_Mono"),
  variable("caveat", "Caveat", "handwriting", "Caveat:wght@400..700", "Caveat"),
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
