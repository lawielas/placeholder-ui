import Link from "next/link";

import { paletteToKit } from "@/colors/kit";
import { getPalette } from "@/colors/palettes";

import { pairStyle } from "../faces";
import { pairingFonts, type Pairing } from "../pairings";

/** The colors a pairing is shown in: its palette's brand kit, in the palette's own mode. */
export function pairingColors(pairing: Pairing) {
  const palette = getPalette(pairing.palette)!;
  const kit = paletteToKit(palette);
  return { palette, kit, colors: kit[palette.mode] };
}

/**
 * A pairing at a glance: a headline and a paragraph in its two fonts, on
 * its palette's colors (a brand kit, so text passes AA), linking to its page.
 */
export function PairingCard({ pairing, headingLevel = "h2" }: { pairing: Pairing; headingLevel?: "h2" | "h3" }) {
  const { heading, body } = pairingFonts(pairing);
  const { colors } = pairingColors(pairing);
  const Heading = headingLevel;
  const same = heading.id === body.id;

  return (
    <Link
      href={`/fonts/pairings/${pairing.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-shadow [contain-intrinsic-height:auto_18rem] [content-visibility:auto] hover:shadow-md"
    >
      <div
        {...pairStyle(heading, body)}
        style={{ ...pairStyle(heading, body).style, background: colors.surface, color: colors.text }}
        className="flex-1 space-y-2 p-6"
      >
        <Heading style={{ fontWeight: pairing.headingWeight }} className="text-3xl leading-tight group-hover:underline">
          {pairing.name}
        </Heading>
        <p className="text-[15px] leading-relaxed" style={{ color: colors.muted }}>
          {pairing.description}
        </p>
      </div>
      <p className="border-t border-line px-6 py-3 text-sm text-ink-soft">
        {same ? (
          <>
            <span className="font-medium text-ink">{heading.name}</span> for everything
          </>
        ) : (
          <>
            <span className="font-medium text-ink">{heading.name}</span> headings,{" "}
            <span className="font-medium text-ink">{body.name}</span> body
          </>
        )}
      </p>
    </Link>
  );
}
