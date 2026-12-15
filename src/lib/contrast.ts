/**
 * WCAG 2.x contrast for solid colors. This checks color pairs only, not a
 * component's overall accessibility (gradients, images and transparency
 * need manual review).
 */

export type Rgb = [number, number, number];

export function parseHex(hex: string): Rgb | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const value = parseInt(match[1], 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function toHex([r, g, b]: Rgb): string {
  return `#${[r, g, b]
    .map((channel) => Math.round(Math.min(255, Math.max(0, channel))).toString(16).padStart(2, "0"))
    .join("")}`.toUpperCase();
}

/** Relative luminance per WCAG 2.x. */
export function luminance([r, g, b]: Rgb): number {
  const [lr, lg, lb] = [r, g, b].map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

/** Contrast ratio between two hex colors, from 1 to 21. */
export function contrastRatio(foreground: string, background: string): number {
  const fg = parseHex(foreground);
  const bg = parseHex(background);
  if (!fg || !bg) return 1;

  const [light, dark] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

export interface ContrastResult {
  ratio: number;
  aa: boolean;
  aaa: boolean;
}

/**
 * AA needs 4.5:1 for normal text and 3:1 for large text (24px, or 18.66px
 * bold, and up). AAA needs 7:1 and 4.5:1.
 */
export function checkContrast(
  foreground: string,
  background: string,
  largeText = false,
): ContrastResult {
  const ratio = contrastRatio(foreground, background);
  return {
    ratio,
    aa: ratio >= (largeText ? 3 : 4.5),
    aaa: ratio >= (largeText ? 4.5 : 7),
  };
}

/** Format a ratio the way WCAG tools usually do, e.g. "4.47:1". */
export function formatRatio(ratio: number): string {
  return `${(Math.floor(ratio * 100) / 100).toFixed(2)}:1`;
}

function mix(from: Rgb, to: Rgb, amount: number): Rgb {
  return from.map((channel, index) => channel + (to[index] - channel) * amount) as Rgb;
}

/**
 * Suggest the closest foreground that reaches `target` against the
 * background, by moving it toward black or white (whichever works with less
 * change). Returns null when the colors can't be parsed.
 */
export function suggestForeground(
  foreground: string,
  background: string,
  target = 4.5,
): string | null {
  const fg = parseHex(foreground);
  const bg = parseHex(background);
  if (!fg || !bg) return null;
  if (contrastRatio(foreground, background) >= target) return toHex(fg);

  const candidates: string[] = [];
  for (const end of [[0, 0, 0], [255, 255, 255]] as Rgb[]) {
    // Binary search for the smallest step toward `end` that passes.
    if (contrastRatio(toHex(end), background) < target) continue;
    let low = 0;
    let high = 1;
    for (let i = 0; i < 20; i++) {
      const middle = (low + high) / 2;
      if (contrastRatio(toHex(mix(fg, end, middle)), background) >= target) high = middle;
      else low = middle;
    }
    candidates.push(toHex(mix(fg, end, high)));
  }

  if (candidates.length === 0) {
    // Even pure black or white can't reach the target; use the best one.
    return contrastRatio("#000000", background) >= contrastRatio("#FFFFFF", background)
      ? "#000000"
      : "#FFFFFF";
  }

  // Prefer the candidate closest to the original color.
  const distance = (hex: string) => {
    const rgb = parseHex(hex)!;
    return rgb.reduce((sum, channel, index) => sum + (channel - fg[index]) ** 2, 0);
  };
  return candidates.sort((a, b) => distance(a) - distance(b))[0];
}
