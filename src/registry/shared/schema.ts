import { z } from "zod";

/**
 * Validators shared by every registry entry, so blocks and components check
 * colors, links and icons the same way.
 */

export const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

/** Page anchors, site paths, web and mail links only: never javascript:. */
export const SAFE_HREF = /^(#[\w-]*|\/[^\s]*|https?:\/\/[^\s]+|mailto:[^\s]+)$/;

export const href = z
  .string()
  .max(300)
  .regex(
    SAFE_HREF,
    "Use a link like /pricing, #features, https://… or mailto:…",
  );

/** One SVG path on a 24×24 grid (what the icon picker writes). Data, never markup. */
export const iconPath = z
  .string()
  .min(1, "Pick an icon.")
  .max(4000)
  .regex(
    /^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s+-]+$/,
    "Pick an icon from the picker.",
  );

/** Image types a logo upload accepts, and the most bytes it may have. */
export const LOGO_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
];
export const LOGO_MAX_BYTES = 64 * 1024;

/**
 * An uploaded logo as a base64 data URL ("" for the sample mark). Only the
 * accepted image types, and no bigger than the limit. It's shown with <img>,
 * where SVG scripts never run.
 */
export const logoImage = z.union([
  z.literal(""),
  z
    .string()
    .max(
      Math.ceil((LOGO_MAX_BYTES * 4) / 3) + 40,
      "Use a logo of 64 KB or less.",
    )
    .regex(
      /^data:image\/(png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/]+=*$/,
      "Upload a PNG, JPEG, WebP or SVG image.",
    ),
]);

/** A trimmed, required short string. */
export const requiredText = (max: number, message = "This can't be empty.") =>
  z.string().trim().min(1, message).max(max);

/** A list with a length range and a friendly message. */
export const listOf = <T extends z.ZodType>(
  item: T,
  min: number,
  max: number,
  noun: string,
) =>
  z
    .array(item)
    .min(
      min,
      min === 1 ? `Add at least one ${noun}.` : `Add at least ${min} ${noun}s.`,
    )
    .max(max, `Up to ${max} ${noun}s.`);
