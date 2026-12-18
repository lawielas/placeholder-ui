import { describe, expect, it } from "vitest";

import { bar } from "./brand-kit.test-fixture";
import { brandValues, decodeKit, DEFAULT_KIT, encodeKit, kitCss, parseKit } from "./brand-kit";

describe("brand kit", () => {
  it("maps tokens to a component's settings, per mode", () => {
    expect(brandValues(bar, DEFAULT_KIT, "light")).toEqual({ backgroundColor: "#6D28D9", textColor: "#FFFFFF", borderRadius: 12 });
    expect(brandValues(bar, DEFAULT_KIT, "dark")).toMatchObject({ backgroundColor: "#A78BFA", textColor: "#1C1917" });
  });

  it("fits the radius into the component's own range", () => {
    expect(brandValues(bar, { ...DEFAULT_KIT, radius: 32 }, "light").borderRadius).toBe(20);
  });

  it("round-trips through a link and rejects anything else", () => {
    expect(decodeKit(encodeKit(DEFAULT_KIT))).toEqual(DEFAULT_KIT);
    expect(decodeKit("not-a-kit")).toBeNull();
    expect(decodeKit(encodeKit({ ...DEFAULT_KIT, radius: 999 }))).toBeNull();
    expect(parseKit({ ...DEFAULT_KIT, light: { ...DEFAULT_KIT.light, primary: "red; background:url(x)" } })).toBeNull();
    expect(parseKit({ ...DEFAULT_KIT, extra: 1 })).toBeNull();
  });

  it("exports CSS variables for light, a dark class and the system setting", () => {
    const css = kitCss(DEFAULT_KIT);
    expect(css).toContain("--pui-primary: #6D28D9;");
    expect(css).toContain(".dark {");
    expect(css).toContain("@media (prefers-color-scheme: dark)");
    expect(css).toContain("--pui-radius: 12px;");
  });
});
