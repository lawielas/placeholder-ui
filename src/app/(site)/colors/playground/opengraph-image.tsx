import { ImageResponse } from "next/og";

import { requireColor } from "@/colors/colors";
import { ogFonts } from "@/components/og/fonts";
import { OgCard, ogSize } from "@/components/og/og-card";

export const alt = "The color playground";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <OgCard
        eyebrow="Color playground"
        title="Choose your own colors"
        description="See what they mean for accessibility, fix what fails, and try them on real components."
        footer="Free, no account"
        swatches={["ivory", "blush", "tomato", "marigold", "emerald", "indigo"].map((slug) => ({ hex: requireColor(slug).hex, share: 1 }))}
      />
    ),
    { ...size, fonts: await ogFonts() },
  );
}
