import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { COLORS } from "@/colors/colors";
import { getPalette } from "@/colors/palettes";
import { FEELINGS, INDUSTRIES } from "@/colors/types";
import { FONTS, fontInstallCode, getFont, pairInstallCode } from "@/config/fonts";
import { DEFAULT_KIT, decodeKit, encodeKit, kitCss, kitFonts, parseKit } from "@/studio/brand-kit";

import { matchPairings, matchTypefaces, paletteOf } from "./matching";
import { PAIRINGS, pairingsWith } from "./pairings";
import { fontWeights, requireTypeface, TYPEFACE_INFO_IDS, TYPEFACES } from "./typefaces";

const FEELING_IDS = new Set<string>(FEELINGS.map((feeling) => feeling.id));
const INDUSTRY_IDS = new Set<string>(INDUSTRIES.map((industry) => industry.id));

describe("typeface registry", () => {
  it("has guidance for every font, and only for fonts on the list", () => {
    expect(TYPEFACES.map((typeface) => typeface.id)).toEqual(FONTS.map((font) => font.id));
    expect(new Set(TYPEFACE_INFO_IDS).size).toBe(TYPEFACE_INFO_IDS.length);
    expect([...TYPEFACE_INFO_IDS].sort()).toEqual(FONTS.map((font) => font.id).sort());
  });

  it.each(TYPEFACES.map((typeface) => [typeface.id, typeface] as const))("%s is complete", (_, typeface) => {
    for (const text of [typeface.summary, typeface.personality, typeface.readability, typeface.avoid]) {
      expect(text.length).toBeGreaterThan(20);
      expect(text).toMatch(/[.!?]$/);
    }
    expect(typeface.roles.length).toBeGreaterThan(0);
    expect(typeface.feelings.length).toBeGreaterThanOrEqual(2);
    for (const feeling of typeface.feelings) expect(FEELING_IDS).toContain(feeling);
    expect(typeface.goodFor.length).toBeGreaterThan(0);
    for (const industry of typeface.goodFor) expect(INDUSTRY_IDS).toContain(industry);
    expect(typeface.similar.length).toBeGreaterThan(0);
    for (const id of typeface.similar) {
      expect(id).not.toBe(typeface.id);
      expect(getFont(id)).not.toBeNull();
    }
  });

  it("never recommends display, script or monospace fonts for body text", () => {
    for (const typeface of TYPEFACES) {
      if (["handwriting", "mono"].includes(typeface.category)) expect(typeface.roles).not.toContain("body");
    }
    expect(requireTypeface("bebas-neue").roles).toEqual(["heading"]);
  });

  it("only gives monospace fonts the code role", () => {
    for (const typeface of TYPEFACES) {
      expect(typeface.roles.includes("code")).toBe(typeface.category === "mono");
    }
  });

  it("knows each font's weights", () => {
    expect(fontWeights(getFont("inter")!)).toEqual([100, 200, 300, 400, 500, 600, 700, 800, 900]);
    expect(fontWeights(getFont("dm-sans")!)).toEqual([100, 200, 300, 400, 500, 600, 700, 800, 900]);
    expect(fontWeights(getFont("lora")!)).toEqual([400, 500, 600, 700]);
    expect(fontWeights(getFont("poppins")!)).toEqual([400, 500, 600, 700]);
    expect(fontWeights(getFont("bebas-neue")!)).toEqual([400]);
    expect(fontWeights(getFont("instrument-serif")!)).toEqual([400]);
  });
});

describe("self-hosted faces", () => {
  // next/font calls can't run in tests, so check the generated file's source.
  const source = readFileSync(path.join(import.meta.dirname, "faces.ts"), "utf8");

  it.each(FONTS.map((font) => [font.id, font] as const))("loads %s without preloading", (_, font) => {
    expect(source).toMatch(new RegExp(`= ${font.nextImport}\\(\\{[^}]*preload: false`));
    expect(source).toContain(`"${font.id}": `);
  });

  it("names a weight for every static font", () => {
    for (const font of FONTS.filter((item) => item.nextOptions)) {
      expect(source).toMatch(new RegExp(`= ${font.nextImport}\\(\\{ weight: `));
    }
  });

  it("has a test stand-in for every font", () => {
    const mock = readFileSync(path.join(import.meta.dirname, "../../tests/mocks/next-font-google.ts"), "utf8");
    for (const font of FONTS) expect(mock).toContain(`export const ${font.nextImport} = `);
  });

  it("never links to Google from the site", () => {
    expect(source).not.toContain("googleapis");
  });
});

describe("pairings", () => {
  it("have unique slugs", () => {
    expect(new Set(PAIRINGS.map((pairing) => pairing.slug)).size).toBe(PAIRINGS.length);
  });

  it.each(PAIRINGS.map((pairing) => [pairing.slug, pairing] as const))("%s is sound", (_, pairing) => {
    const heading = requireTypeface(pairing.heading);
    const body = requireTypeface(pairing.body);
    expect(heading.roles).toContain("heading");
    expect(body.roles).toContain("body");
    expect(fontWeights(heading)).toContain(pairing.headingWeight);
    expect(getPalette(pairing.palette)).toBeDefined();
    expect(pairing.why.length).toBeGreaterThan(60);
    expect(pairing.feelings.length).toBeGreaterThanOrEqual(2);
    for (const feeling of pairing.feelings) expect(FEELING_IDS).toContain(feeling);
    for (const industry of pairing.industries) expect(INDUSTRY_IDS).toContain(industry);
  });

  it("are listed on the pages of the fonts they use", () => {
    expect(pairingsWith("fraunces").map((pairing) => pairing.slug)).toContain("sunday-kitchen");
    expect(pairingsWith("work-sans").map((pairing) => pairing.slug)).toEqual(["sunday-kitchen", "gig-poster"]);
  });
});

describe("pairing install code", () => {
  const fraunces = getFont("fraunces")!;
  const workSans = getFont("work-sans")!;

  it("loads both fonts and puts each on its job (Next.js)", () => {
    const code = pairInstallCode(fraunces, workSans, "next");
    expect(code).toContain('import { Fraunces, Work_Sans } from "next/font/google";');
    expect(code).toContain('variable: "--font-heading"');
    expect(code).toContain('variable: "--font-body"');
    expect(code).toContain("font-family: var(--font-body), ui-sans-serif");
    expect(code).toContain("h1, h2, h3, h4, h5, h6 {\n  font-family: var(--font-heading), ui-serif");
  });

  it("installs both packages (Vite) and links both families (HTML)", () => {
    const vite = pairInstallCode(fraunces, workSans, "vite");
    expect(vite).toContain("npm install @fontsource-variable/fraunces @fontsource-variable/work-sans");
    expect(vite).toContain('--font-heading: "Fraunces Variable"');
    const html = pairInstallCode(fraunces, workSans, "html");
    expect(html).toContain("family=Fraunces:opsz,wght@9..144,100..900&family=Work+Sans:wght@100..900");
  });

  it("changes only headings when there's no body font", () => {
    const code = pairInstallCode(fraunces, null, "next");
    expect(code).toContain('import { Fraunces } from "next/font/google";');
    expect(code).toContain("className={heading.variable}");
    expect(code).not.toContain("--font-body");
    expect(pairInstallCode(fraunces, null, "vite")).not.toContain("--font-sans");
  });

  it("is the one-font setup when both are the same", () => {
    expect(pairInstallCode(workSans, workSans, "next")).toBe(fontInstallCode(workSans, "next"));
  });

  it("names the weights static fonts need", () => {
    expect(pairInstallCode(getFont("bebas-neue")!, workSans, "next")).toContain('Bebas_Neue({ weight: "400", subsets');
  });
});

describe("fonts in the brand kit", () => {
  it("keeps loading kits saved before fonts existed", () => {
    const old = { light: DEFAULT_KIT.light, dark: DEFAULT_KIT.dark, radius: 8 };
    expect(parseKit(old)).toEqual(old);
    expect(kitFonts(parseKit(old)!)).toEqual({ heading: null, body: null });
  });

  it("accepts fonts on the list and rejects anything else", () => {
    const kit = { ...DEFAULT_KIT, fonts: { heading: "fraunces", body: "work-sans" } };
    expect(parseKit(kit)).toEqual(kit);
    expect(parseKit({ ...DEFAULT_KIT, fonts: { heading: "https://evil.example/f.css", body: null } })).toBeNull();
    expect(parseKit({ ...DEFAULT_KIT, fonts: { heading: "fraunces" } })).toBeNull();
  });

  it("travels in a ?kit= link", () => {
    const kit = { ...DEFAULT_KIT, fonts: { heading: "playfair-display", body: null } };
    expect(decodeKit(encodeKit(kit))).toEqual(kit);
  });

  it("names the fonts in the exported CSS", () => {
    expect(kitCss({ ...DEFAULT_KIT, fonts: { heading: "fraunces", body: "work-sans" } })).toContain(
      "/* Fonts: Fraunces and Work Sans.",
    );
    expect(kitCss(DEFAULT_KIT)).not.toContain("Fonts:");
  });
});

describe("fonts that match colors", () => {
  const picksOf = (slug: string) => {
    const palette = getPalette(slug)!;
    const hex = (color: string) => COLORS.find((item) => item.slug === color)!.hex;
    return { base: hex(palette.base), support: hex(palette.support), accent: hex(palette.accent), text: hex(palette.text) };
  };

  it("leads with a palette's own pairing", () => {
    for (const pairing of PAIRINGS) {
      const picks = picksOf(pairing.palette);
      expect(paletteOf(picks)?.slug).toBe(pairing.palette);
      const [best] = matchPairings(picks);
      expect(best.pairing.slug).toBe(pairing.slug);
      expect(best.reason).toBe(`Chosen for the ${getPalette(pairing.palette)!.name} palette.`);
    }
  });

  it("matches custom colors by feeling, with a reason", () => {
    const warm = { base: "#FFF7ED", support: "#FED7AA", accent: "#C2410C", text: "#431407" };
    expect(paletteOf(warm)).toBeUndefined();
    const matches = matchPairings(warm);
    expect(matches).toHaveLength(4);
    for (const match of matches) expect(match.reason).toMatch(/^Feels .+, like your colors\.$|^A neutral/);
  });

  it("only offers body fonts that read well in paragraphs", () => {
    const picks = picksOf("sticker-book");
    for (const { typeface } of matchTypefaces(picks, "body")) expect(typeface.roles).toContain("body");
    for (const { typeface } of matchTypefaces(picks, "heading")) expect(typeface.roles).toContain("heading");
  });

  it("gives different moods different fonts", () => {
    const playful = matchTypefaces(picksOf("sticker-book"), "heading").map((match) => match.typeface.id);
    const serious = matchTypefaces(picksOf("trusted-ledger"), "heading").map((match) => match.typeface.id);
    expect(playful).not.toEqual(serious);
  });
});
