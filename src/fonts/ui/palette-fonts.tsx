"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";

import type { Picks } from "@/colors/matching";
import { PaletteShowcase } from "@/colors/ui/palette-showcase";
import type { BrandKit, BrandMode } from "@/studio/brand-kit";

import { faceStack } from "../faces";
import { matchPairings } from "../matching";
import { pairingFonts } from "../pairings";

/**
 * A palette page's fonts and live samples, together: two pairings that
 * match the palette (its own first), and the samples below set in the one
 * you choose. The studio links in the samples carry the fonts too.
 */
export function PaletteFontsAndExamples({
  picks,
  kit,
  support,
  mode,
  sectionClassName,
}: {
  picks: Picks;
  kit: BrandKit;
  support: string;
  mode: BrandMode;
  sectionClassName: string;
}) {
  const options = matchPairings(picks, 2);
  const [selected, setSelected] = useState(options[0].pairing.slug);
  const current = options.find(({ pairing }) => pairing.slug === selected) ?? options[0];
  const { heading, body } = pairingFonts(current.pairing);
  const colors = kit[mode];

  const fontStyle = {
    fontFamily: faceStack(body),
    "--pui-heading-font": faceStack(heading),
  } as CSSProperties;

  return (
    <>
      <section id="fonts" aria-labelledby="fonts-title" className={sectionClassName}>
        <div className="space-y-1">
          <h2 id="fonts-title" className="font-display text-2xl font-semibold">
            Fonts for this palette
          </h2>
          <p className="text-ink-soft">Two pairings with the same feeling. Choose one to see the samples below in it.</p>
        </div>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {options.map(({ pairing, reason }) => {
            const fonts = pairingFonts(pairing);
            const active = pairing.slug === current.pairing.slug;
            return (
              <li key={pairing.slug} className="flex flex-col gap-2">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelected(pairing.slug)}
                  className="flex w-full flex-1 flex-col overflow-hidden rounded-2xl border-2 border-line text-left transition-colors hover:border-line-strong aria-pressed:border-accent"
                >
                  <span
                    style={{
                      fontFamily: faceStack(fonts.body),
                      background: colors.surface,
                      color: colors.text,
                    }}
                    className="block flex-1 space-y-1.5 p-5"
                  >
                    <span
                      style={{ fontFamily: faceStack(fonts.heading), fontWeight: pairing.headingWeight }}
                      className="block text-2xl leading-tight"
                    >
                      {pairing.name}
                    </span>
                    <span className="block text-[15px] leading-relaxed" style={{ color: colors.muted }}>
                      {pairing.description}
                    </span>
                  </span>
                  <span className="flex items-center justify-between gap-3 border-t border-line bg-surface px-5 py-2.5 text-sm">
                    <span className="text-ink-soft">
                      {fonts.heading.id === fonts.body.id ? (
                        <span className="font-medium text-ink">{fonts.heading.name}</span>
                      ) : (
                        <>
                          <span className="font-medium text-ink">{fonts.heading.name}</span> +{" "}
                          <span className="font-medium text-ink">{fonts.body.name}</span>
                        </>
                      )}
                      <span className="block text-xs text-muted">{reason}</span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-accent-strong">
                      {active ? "In the samples" : "Preview"}
                    </span>
                  </span>
                </button>
                <Link
                  href={`/fonts/pairings/${pairing.slug}`}
                  className="self-start text-sm font-medium text-accent-strong underline underline-offset-2 hover:no-underline"
                >
                  About {pairing.name}
                  <span className="sr-only"> font pairing</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p role="status" className="sr-only">
          Samples are set in {current.pairing.name}.
        </p>
      </section>

      <section id="examples" aria-labelledby="examples-title" className={sectionClassName}>
        <h2 id="examples-title" className="font-display text-2xl font-semibold">
          See it on real components
        </h2>
        <div style={fontStyle} data-heading-font={heading.id}>
          <PaletteShowcase kit={{ ...kit, fonts: { heading: heading.id, body: body.id } }} support={support} defaultMode={mode} />
        </div>
      </section>
    </>
  );
}
