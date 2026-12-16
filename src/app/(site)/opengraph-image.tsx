import { ImageResponse } from "next/og";

import { ogFonts } from "@/components/og/fonts";
import { OgCard, ogSize } from "@/components/og/og-card";
import { siteConfig } from "@/config/site";
import { getComponentSlugs } from "@/registry/lookup";

export const alt = `${siteConfig.name}: ${siteConfig.description}`;
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <OgCard
        eyebrow="The open-source component studio"
        title="Your imagination. Your interface."
        description={siteConfig.description}
        footer={`${getComponentSlugs().length} components · Customize, then copy TSX or JSX`}
      />
    ),
    { ...size, fonts: await ogFonts() },
  );
}
