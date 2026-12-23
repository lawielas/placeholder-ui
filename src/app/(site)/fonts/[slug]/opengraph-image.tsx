import { ImageResponse } from "next/og";

import { ogFonts } from "@/components/og/fonts";
import { OgCard, ogSize } from "@/components/og/og-card";
import { siteConfig } from "@/config/site";
import { getTypeface, TYPEFACES } from "@/fonts/typefaces";

export const alt = `A typeface from ${siteConfig.name}`;
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return TYPEFACES.map((typeface) => ({ slug: typeface.id }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const typeface = getTypeface((await params).slug);
  if (!typeface) return new Response(null, { status: 404 });

  return new ImageResponse(
    (
      <OgCard
        eyebrow="Font"
        title={typeface.name}
        description={typeface.summary}
        footer="How it feels, where it reads well, pairings and install steps"
      />
    ),
    { ...size, fonts: await ogFonts() },
  );
}
