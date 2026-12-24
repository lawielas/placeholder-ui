import { ImageResponse } from "next/og";

import { ogFonts } from "@/components/og/fonts";
import { OgCard, ogSize } from "@/components/og/og-card";
import { siteConfig } from "@/config/site";
import { getPairing, pairingFonts, PAIRINGS } from "@/fonts/pairings";

export const alt = `A font pairing from ${siteConfig.name}`;
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return PAIRINGS.map((pairing) => ({ slug: pairing.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const pairing = getPairing((await params).slug);
  if (!pairing) return new Response(null, { status: 404 });
  const { heading, body } = pairingFonts(pairing);

  return new ImageResponse(
    (
      <OgCard
        eyebrow="Font pairing"
        title={pairing.name}
        description={pairing.description}
        footer={heading.id === body.id ? `${heading.name} for everything` : `${heading.name} with ${body.name}`}
      />
    ),
    { ...size, fonts: await ogFonts() },
  );
}
