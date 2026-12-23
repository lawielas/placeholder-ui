/**
 * Self-hosted faces for every font in src/config/fonts.ts (generated from
 * that list; src/fonts/fonts.test.ts checks they match). next/font downloads
 * each font when the site builds and serves it from our own domain, so
 * visitors never contact Google. Nothing is preloaded: a browser fetches a
 * font file only when text on the page uses it.
 */
import type { NextFont } from "next/dist/compiled/@next/font";
import type { CSSProperties } from "react";
import {
  Archivo,
  Atkinson_Hyperlegible_Next,
  Bebas_Neue,
  Bricolage_Grotesque,
  Caveat,
  DM_Sans,
  DM_Serif_Display,
  Dancing_Script,
  EB_Garamond,
  Figtree,
  Fira_Code,
  Fraunces,
  Fredoka,
  Geist,
  Geist_Mono,
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Instrument_Sans,
  Instrument_Serif,
  Inter,
  JetBrains_Mono,
  Karla,
  Lexend,
  Libre_Baskerville,
  Lora,
  Manrope,
  Merriweather,
  Newsreader,
  Nunito,
  Oswald,
  Outfit,
  Pacifico,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Poppins,
  Public_Sans,
  Quicksand,
  Roboto_Slab,
  Rubik,
  Sora,
  Source_Sans_3,
  Source_Serif_4,
  Space_Grotesk,
  Space_Mono,
  Syne,
  Unbounded,
  Work_Sans,
  Young_Serif,
} from "next/font/google";

import { fontFallback, type Font } from "@/config/fonts";

// next/font needs each call at module scope with literal options.
const inter = Inter({ subsets: ["latin"], display: "swap", preload: false });
const geist = Geist({ subsets: ["latin"], display: "swap", preload: false });
const manrope = Manrope({ subsets: ["latin"], display: "swap", preload: false });
const poppins = Poppins({ weight: ["400", "500", "600", "700"], subsets: ["latin"], display: "swap", preload: false });
const nunito = Nunito({ subsets: ["latin"], display: "swap", preload: false });
const dmSans = DM_Sans({ subsets: ["latin"], display: "swap", preload: false });
const plusJakartaSans = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap", preload: false });
const workSans = Work_Sans({ subsets: ["latin"], display: "swap", preload: false });
const figtree = Figtree({ subsets: ["latin"], display: "swap", preload: false });
const outfit = Outfit({ subsets: ["latin"], display: "swap", preload: false });
const lexend = Lexend({ subsets: ["latin"], display: "swap", preload: false });
const publicSans = Public_Sans({ subsets: ["latin"], display: "swap", preload: false });
const sourceSans3 = Source_Sans_3({ subsets: ["latin"], display: "swap", preload: false });
// Next has no fallback metrics for this one; without this it warns on every build.
const atkinsonHyperlegibleNext = Atkinson_Hyperlegible_Next({ subsets: ["latin"], display: "swap", preload: false, adjustFontFallback: false });
const ibmPlexSans = IBM_Plex_Sans({ subsets: ["latin"], display: "swap", preload: false });
const instrumentSans = Instrument_Sans({ subsets: ["latin"], display: "swap", preload: false });
const rubik = Rubik({ subsets: ["latin"], display: "swap", preload: false });
const karla = Karla({ subsets: ["latin"], display: "swap", preload: false });
const bricolageGrotesque = Bricolage_Grotesque({ subsets: ["latin"], display: "swap", preload: false });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], display: "swap", preload: false });
const sora = Sora({ subsets: ["latin"], display: "swap", preload: false });
const syne = Syne({ subsets: ["latin"], display: "swap", preload: false });
const unbounded = Unbounded({ subsets: ["latin"], display: "swap", preload: false });
const archivo = Archivo({ subsets: ["latin"], display: "swap", preload: false });
const bebasNeue = Bebas_Neue({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
const oswald = Oswald({ subsets: ["latin"], display: "swap", preload: false });
const fredoka = Fredoka({ subsets: ["latin"], display: "swap", preload: false });
const quicksand = Quicksand({ subsets: ["latin"], display: "swap", preload: false });
const fraunces = Fraunces({ subsets: ["latin"], display: "swap", preload: false });
const instrumentSerif = Instrument_Serif({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
const lora = Lora({ subsets: ["latin"], display: "swap", preload: false });
const playfairDisplay = Playfair_Display({ subsets: ["latin"], display: "swap", preload: false });
const merriweather = Merriweather({ subsets: ["latin"], display: "swap", preload: false });
const sourceSerif4 = Source_Serif_4({ subsets: ["latin"], display: "swap", preload: false });
const libreBaskerville = Libre_Baskerville({ subsets: ["latin"], display: "swap", preload: false });
const dmSerifDisplay = DM_Serif_Display({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
const ebGaramond = EB_Garamond({ subsets: ["latin"], display: "swap", preload: false });
const newsreader = Newsreader({ subsets: ["latin"], display: "swap", preload: false });
const youngSerif = Young_Serif({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
const robotoSlab = Roboto_Slab({ subsets: ["latin"], display: "swap", preload: false });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], display: "swap", preload: false });
const geistMono = Geist_Mono({ subsets: ["latin"], display: "swap", preload: false });
const ibmPlexMono = IBM_Plex_Mono({ weight: ["400", "500", "600", "700"], subsets: ["latin"], display: "swap", preload: false });
const firaCode = Fira_Code({ subsets: ["latin"], display: "swap", preload: false });
const spaceMono = Space_Mono({ weight: ["400", "700"], subsets: ["latin"], display: "swap", preload: false });
const caveat = Caveat({ subsets: ["latin"], display: "swap", preload: false });
const dancingScript = Dancing_Script({ subsets: ["latin"], display: "swap", preload: false });
const pacifico = Pacifico({ weight: "400", subsets: ["latin"], display: "swap", preload: false });

const FACES: Record<string, NextFont> = {
  "inter": inter,
  "geist": geist,
  "manrope": manrope,
  "poppins": poppins,
  "nunito": nunito,
  "dm-sans": dmSans,
  "plus-jakarta-sans": plusJakartaSans,
  "work-sans": workSans,
  "figtree": figtree,
  "outfit": outfit,
  "lexend": lexend,
  "public-sans": publicSans,
  "source-sans-3": sourceSans3,
  "atkinson-hyperlegible-next": atkinsonHyperlegibleNext,
  "ibm-plex-sans": ibmPlexSans,
  "instrument-sans": instrumentSans,
  "rubik": rubik,
  "karla": karla,
  "bricolage-grotesque": bricolageGrotesque,
  "space-grotesk": spaceGrotesk,
  "sora": sora,
  "syne": syne,
  "unbounded": unbounded,
  "archivo": archivo,
  "bebas-neue": bebasNeue,
  "oswald": oswald,
  "fredoka": fredoka,
  "quicksand": quicksand,
  "fraunces": fraunces,
  "instrument-serif": instrumentSerif,
  "lora": lora,
  "playfair-display": playfairDisplay,
  "merriweather": merriweather,
  "source-serif-4": sourceSerif4,
  "libre-baskerville": libreBaskerville,
  "dm-serif-display": dmSerifDisplay,
  "eb-garamond": ebGaramond,
  "newsreader": newsreader,
  "young-serif": youngSerif,
  "roboto-slab": robotoSlab,
  "jetbrains-mono": jetbrainsMono,
  "geist-mono": geistMono,
  "ibm-plex-mono": ibmPlexMono,
  "fira-code": firaCode,
  "space-mono": spaceMono,
  "caveat": caveat,
  "dancing-script": dancingScript,
  "pacifico": pacifico,
};

/** The CSS font-family for a font id (self-hosted), or undefined for unknown ids. */
export function faceFamily(id: string | null | undefined): string | undefined {
  return id && Object.hasOwn(FACES, id) ? FACES[id].style.fontFamily : undefined;
}

export const FACE_IDS = Object.keys(FACES);

/** The self-hosted family plus its category's fallbacks, for inline styles. */
export function faceStack(font: Font): string {
  return `${faceFamily(font.id) ?? `"${font.name}"`}, ${fontFallback(font.category)}`;
}

/**
 * Styles that set a body font and a heading font on a wrapper. Headings
 * inside pick theirs up from the data-heading-font rule in globals.css.
 */
export function pairStyle(heading: Font, body: Font): { style: CSSProperties; "data-heading-font": string } {
  return {
    style: { fontFamily: faceStack(body), "--pui-heading-font": faceStack(heading) } as CSSProperties,
    "data-heading-font": heading.id,
  };
}
