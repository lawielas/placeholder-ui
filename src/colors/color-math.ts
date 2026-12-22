import { contrastRatio, parseHex, toHex, type Rgb } from "@/lib/contrast";

/**
 * Color conversions and the small amount of math the color pages need:
 * formats to copy, a shade scale, harmonies and "closest color". Shades and
 * harmonies work in OKLCH, so lightness steps look even and hues stay true.
 */

export type Oklch = { l: number; c: number; h: number };

const toLinear = (channel: number) => {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (value: number) =>
  255 *
  (value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055);

/** sRGB → OKLab (Björn Ottosson's matrices). */
export function toOklab([r, g, b]: Rgb): [number, number, number] {
  const [lr, lg, lb] = [r, g, b].map(toLinear);
  const l = Math.cbrt(
    0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb,
  );
  const m = Math.cbrt(
    0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb,
  );
  const s = Math.cbrt(
    0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb,
  );
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function fromOklab([L, a, b]: [number, number, number]): [
  number,
  number,
  number,
] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function hexToOklch(hex: string): Oklch {
  const [L, a, b] = toOklab(parseHex(hex) ?? [0, 0, 0]);
  const c = Math.hypot(a, b);
  const h = c < 0.0001 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  return { l: L, c, h };
}

const inGamut = (linear: number[]) =>
  linear.every((v) => v >= -0.0001 && v <= 1.0001);

/** OKLCH → hex. Out-of-range colors keep their lightness and hue and lose chroma until they fit. */
export function oklchToHex({ l, c, h }: Oklch): string {
  const angle = (h * Math.PI) / 180;
  const lab = (chroma: number): [number, number, number] => [
    l,
    chroma * Math.cos(angle),
    chroma * Math.sin(angle),
  ];
  let linear = fromOklab(lab(c));
  if (!inGamut(linear)) {
    let low = 0;
    let high = c;
    for (let i = 0; i < 24; i++) {
      const middle = (low + high) / 2;
      if (inGamut(fromOklab(lab(middle)))) low = middle;
      else high = middle;
    }
    linear = fromOklab(lab(low));
  }
  return toHex(
    linear.map((v) => fromLinear(Math.min(1, Math.max(0, v)))) as Rgb,
  );
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const [r, g, b] = (parseHex(hex) ?? [0, 0, 0]).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h =
    max === r
      ? (g - b) / d + (g < b ? 6 : 0)
      : max === g
        ? (b - r) / d + 2
        : (r - g) / d + 4;
  return {
    h: Math.round(h * 60),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/** The ways a developer might want to paste a color. */
export function colorFormats(hex: string, cssName: string) {
  const [r, g, b] = parseHex(hex) ?? [0, 0, 0];
  const hsl = hexToHsl(hex);
  const ok = hexToOklch(hex);
  return [
    { label: "HEX", value: hex.toUpperCase() },
    { label: "RGB", value: `rgb(${r} ${g} ${b})` },
    { label: "HSL", value: `hsl(${hsl.h} ${hsl.s}% ${hsl.l}%)` },
    {
      label: "OKLCH",
      value: `oklch(${(ok.l * 100).toFixed(1)}% ${ok.c.toFixed(3)} ${ok.h.toFixed(1)})`,
    },
    {
      label: "CSS variable",
      value: `--color-${cssName}: ${hex.toUpperCase()};`,
    },
    { label: "Tailwind", value: `bg-[${hex.toUpperCase()}]` },
  ];
}

export const SHADE_STEPS = [
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
] as const;
// OKLCH lightness for each step, close to Tailwind's own scales.
const SHADE_LIGHTNESS = [
  0.975, 0.94, 0.885, 0.81, 0.72, 0.63, 0.54, 0.46, 0.39, 0.32, 0.24,
];

/**
 * A 50–950 scale around the color. Its hue stays; chroma eases off at the
 * very light and very dark ends, where full chroma looks neon or muddy.
 */
export function shades(hex: string) {
  const base = hexToOklch(hex);
  return SHADE_STEPS.map((step, index) => {
    const l = SHADE_LIGHTNESS[index];
    const ease = Math.min(1, 1 - Math.abs(l - 0.6) * 0.9);
    const value = oklchToHex({
      l,
      c: base.c * Math.max(0.25, ease),
      h: base.h,
    });
    return { step, hex: value };
  });
}

/** The shade step whose lightness is closest to the color itself. */
export function nearestStep(hex: string) {
  const l = hexToOklch(hex).l;
  let best = 0;
  SHADE_LIGHTNESS.forEach((value, index) => {
    if (Math.abs(value - l) < Math.abs(SHADE_LIGHTNESS[best] - l)) best = index;
  });
  return SHADE_STEPS[best];
}

export const rotateHue = (hex: string, degrees: number) => {
  const ok = hexToOklch(hex);
  return oklchToHex({ ...ok, h: (ok.h + degrees + 360) % 360 });
};

/** Classic color-wheel partners, turned in OKLCH so they keep the same lightness. */
export function harmonies(hex: string) {
  return [
    {
      id: "complementary",
      label: "Complementary",
      hint: "Opposite on the wheel: the strongest contrast.",
      colors: [rotateHue(hex, 180)],
    },
    {
      id: "analogous",
      label: "Analogous",
      hint: "Next door on the wheel: calm and cohesive.",
      colors: [rotateHue(hex, -30), rotateHue(hex, 30)],
    },
    {
      id: "triadic",
      label: "Triadic",
      hint: "Evenly spaced: lively but balanced.",
      colors: [rotateHue(hex, 120), rotateHue(hex, 240)],
    },
    {
      id: "split",
      label: "Split complementary",
      hint: "Either side of the opposite: contrast with less tension.",
      colors: [rotateHue(hex, 150), rotateHue(hex, 210)],
    },
  ];
}

/** Perceptual distance (OKLab, ×100 so ~2 is "just noticeable"). */
export function distance(a: string, b: string) {
  const [l1, a1, b1] = toOklab(parseHex(a) ?? [0, 0, 0]);
  const [l2, a2, b2] = toOklab(parseHex(b) ?? [0, 0, 0]);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2) * 100;
}

/** Black or white text, whichever reads better on the color, and its ratio. */
export function bestText(background: string) {
  const onWhite = contrastRatio("#FFFFFF", background);
  const onBlack = contrastRatio("#0C0A09", background);
  return onWhite >= onBlack
    ? { hex: "#FFFFFF", ratio: onWhite }
    : { hex: "#0C0A09", ratio: onBlack };
}

/** Mix two hex colors in sRGB (amount 0 = a, 1 = b). */
export function mixHex(a: string, b: string, amount: number) {
  const from = parseHex(a) ?? [0, 0, 0];
  const to = parseHex(b) ?? [0, 0, 0];
  return toHex(
    from.map(
      (channel, index) => channel + (to[index] - channel) * amount,
    ) as Rgb,
  );
}
