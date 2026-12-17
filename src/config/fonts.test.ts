import { describe, expect, it } from "vitest";

import { FONTS, fontInstallCode, fontStack, getFont, googleFontsUrl } from "./fonts";

describe("fonts", () => {
  it("only knows the fonts on the list", () => {
    expect(getFont("inter")?.name).toBe("Inter");
    expect(getFont("https://evil.example/font.css")).toBeNull();
    expect(getFont(null)).toBeNull();
    expect(new Set(FONTS.map((font) => font.id)).size).toBe(FONTS.length);
  });

  it("builds the Google Fonts URL from the list, not from input", () => {
    expect(googleFontsUrl(getFont("dm-sans")!)).toBe(
      "https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,100..1000&display=swap",
    );
  });

  it("gives a family with a fallback stack", () => {
    expect(fontStack(getFont("lora")!)).toBe('"Lora", ui-serif, Georgia, serif');
  });

  it.each(FONTS.map((font) => [font.id, font] as const))("has install steps for %s", (_, font) => {
    const next = fontInstallCode(font, "next");
    expect(next).toContain(`import { ${font.nextImport} } from "next/font/google";`);
    expect(next).toContain(`${font.nextImport}({`);
    expect(next).toContain("className={font.className}");

    const vite = fontInstallCode(font, "vite");
    expect(vite).toContain(`npm install ${font.fontsource}`);
    for (const path of font.fontsourceImports ?? [font.fontsource]) expect(vite).toContain(`import "${path}";`);
    expect(vite).toContain(`"${font.fontsourceFamily}"`);

    const html = fontInstallCode(font, "html");
    expect(html).toContain(googleFontsUrl(font));
    expect(html).toContain("GDPR");
  });

  it("gives static fonts the weight next/font needs", () => {
    expect(fontInstallCode(getFont("instrument-serif")!, "next")).toContain('Instrument_Serif({ weight: "400", subsets');
  });

  it("loads every Poppins weight it uses (static font)", () => {
    const poppins = getFont("poppins")!;
    expect(fontInstallCode(poppins, "next")).toContain('Poppins({ weight: ["400", "500", "600", "700"], subsets');
    const vite = fontInstallCode(poppins, "vite");
    expect(vite).toContain('import "@fontsource/poppins/600.css";');
    expect(vite).toContain('"Poppins", ui-sans-serif');
  });
});
