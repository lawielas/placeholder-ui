"use client";

import Link from "next/link";
import { useState } from "react";

import type { BrandFonts, BrandKit } from "@/studio/brand-kit";
import { setBrandKit, useBrandKit } from "@/studio/brand-kit-store";

/**
 * Put a pairing in the brand kit, so every component in the gallery and
 * the studio previews it. "Fonts only" keeps your colors; the palette
 * option also brings the colors the pairing was shown in.
 */
export function UseFontsButton({
  fonts,
  name,
  paletteKit,
  paletteName,
}: {
  fonts: BrandFonts;
  name: string;
  paletteKit?: BrandKit;
  paletteName?: string;
}) {
  const { kit } = useBrandKit();
  const [applied, setApplied] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setBrandKit({ kit: { ...kit, fonts }, enabled: true });
            setApplied(`${name} fonts are in your brand kit, with your colors.`);
          }}
          className="rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-on-ink transition-colors hover:bg-ink-soft"
        >
          Use these fonts in my brand kit
        </button>
        {paletteKit && paletteName && (
          <button
            type="button"
            onClick={() => {
              setBrandKit({ kit: { ...paletteKit, fonts }, enabled: true });
              setApplied(`${name} fonts and the ${paletteName} palette are your brand kit now.`);
            }}
            className="rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-line-strong"
          >
            Use with the {paletteName} colors
          </button>
        )}
      </div>
      <p role="status" className="text-sm text-ink-soft">
        {applied && (
          <>
            {applied}{" "}
            <Link href="/components" className="font-medium text-accent-strong underline underline-offset-2">
              See it on every component
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
