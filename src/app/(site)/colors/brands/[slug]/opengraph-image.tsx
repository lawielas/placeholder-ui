import { ImageResponse } from "next/og";

import { requireColor } from "@/colors/colors";
import { getPalette, PALETTES } from "@/colors/palettes";
import { ogFonts } from "@/components/og/fonts";
import { OgCard, ogSize } from "@/components/og/og-card";
import { siteConfig } from "@/config/site";

export const alt = `A brand palette from ${siteConfig.name}`;
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return PALETTES.map((palette) => ({ slug: palette.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const palette = getPalette((await params).slug);
  if (!palette) return new Response(null, { status: 404 });

  return new ImageResponse(
    (
      <OgCard
        eyebrow="Brand palette"
        title={palette.name}
        description={palette.description}
        footer="See it on real components, light and dark"
        swatches={[palette.base, palette.support, palette.accent].map((slug, index) => ({
          hex: requireColor(slug).hex,
          share: palette.proportions[index],
        }))}
      />
    ),
    { ...size, fonts: await ogFonts() },
  );
}
