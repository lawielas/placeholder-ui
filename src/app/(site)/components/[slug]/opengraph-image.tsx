import { ImageResponse } from "next/og";

import { ogFonts } from "@/components/og/fonts";
import { OgCard, ogSize } from "@/components/og/og-card";
import { categoryLabel } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { getComponent, getComponentSlugs } from "@/registry/lookup";

export const alt = `A component from ${siteConfig.name}`;
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return getComponentSlugs().map((slug) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const definition = getComponent(slug)?.definition;

  return new ImageResponse(
    (
      <OgCard
        eyebrow={definition ? categoryLabel(definition.category) : "Components"}
        title={definition?.name ?? "Component"}
        description={definition?.description ?? siteConfig.description}
        footer="Customize it in the studio, then copy TSX or JSX · Zero dependencies"
      />
    ),
    { ...size, fonts: await ogFonts() },
  );
}
