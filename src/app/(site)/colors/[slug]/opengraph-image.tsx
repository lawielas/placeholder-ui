import { ImageResponse } from "next/og";

import { shades } from "@/colors/color-math";
import { COLORS, getColor } from "@/colors/colors";
import { ogFonts } from "@/components/og/fonts";
import { OgCard, ogSize } from "@/components/og/og-card";
import { siteConfig } from "@/config/site";

export const alt = `A color from ${siteConfig.name}`;
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return COLORS.map((color) => ({ slug: color.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const color = getColor((await params).slug);
  if (!color) return new Response(null, { status: 404 });

  return new ImageResponse(
    (
      <OgCard
        eyebrow={color.hex}
        title={color.name}
        description={color.description}
        footer="Shades, meanings and what to pair it with"
        swatches={[{ hex: color.hex, share: 5 }, ...shades(color.hex).map(({ hex }) => ({ hex, share: 0.4 }))]}
      />
    ),
    { ...size, fonts: await ogFonts() },
  );
}
