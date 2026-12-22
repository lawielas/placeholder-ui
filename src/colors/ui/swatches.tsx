import Link from "next/link";

import { contrastRatio, suggestForeground } from "@/lib/contrast";

import { bestText } from "../color-math";
import { requireColor } from "../colors";
import type { Color, Palette } from "../types";

/** A color card that links to the color's page. */
export function ColorCard({ color }: { color: Color }) {
  return (
    <Link
      href={`/colors/${color.slug}`}
      className="group block overflow-hidden rounded-xl border border-line bg-surface transition-shadow hover:shadow-md"
    >
      <span
        aria-hidden="true"
        className="block h-20"
        style={{ backgroundColor: color.hex }}
      />
      <span className="flex items-baseline justify-between gap-2 px-3 py-2.5">
        <span className="font-medium text-ink group-hover:underline">
          {color.name}
        </span>
        <code className="font-mono text-xs text-muted">{color.hex}</code>
      </span>
    </Link>
  );
}

/** The palette's colors at their share of the page, with a key underneath. */
export function ProportionBar({
  palette,
  labelled = true,
}: {
  palette: Palette;
  labelled?: boolean;
}) {
  const roles = paletteRoles(palette);
  return (
    <div className="space-y-2">
      <div
        aria-hidden="true"
        className="flex h-14 overflow-hidden rounded-xl ring-1 ring-black/10"
      >
        {roles.slice(0, 3).map((role) => (
          <span
            key={role.id}
            className="h-full"
            style={{ width: `${role.share}%`, backgroundColor: role.color.hex }}
          />
        ))}
      </div>
      {labelled && (
        <ul className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
          {roles.map((role) => (
            <li key={role.id} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-3 shrink-0 rounded-full ring-1 ring-black/15"
                style={{ backgroundColor: role.color.hex }}
              />
              <span className="text-ink-soft">
                {role.label}
                {role.share ? `, ${role.share}%` : ""}:{" "}
                <Link
                  href={`/colors/${role.color.slug}`}
                  className="font-medium text-ink underline decoration-line-strong decoration-2 underline-offset-4 transition-colors hover:decoration-accent"
                >
                  {role.color.name}
                </Link>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function paletteRoles(palette: Palette) {
  return [
    {
      id: "base",
      label: "Base",
      hint: "Page backgrounds",
      color: requireColor(palette.base),
      share: palette.proportions[0],
    },
    {
      id: "support",
      label: "Support",
      hint: "Sections, cards and panels",
      color: requireColor(palette.support),
      share: palette.proportions[1],
    },
    {
      id: "accent",
      label: "Accent",
      hint: "Buttons, links and highlights",
      color: requireColor(palette.accent),
      share: palette.proportions[2],
    },
    {
      id: "text",
      label: "Text",
      hint: "Headings and body copy",
      color: requireColor(palette.text),
      share: 0,
    },
  ];
}

/** A small, static interface in the palette's colors, to see the roles at work. */
export function PaletteMock({ palette }: { palette: Palette }) {
  const [base, support, accent, text] = paletteRoles(palette).map(
    (role) => role.color.hex,
  );
  // Small button text needs 4.5:1; nudge black or white until it gets there.
  const best = bestText(accent).hex;
  const onAccent =
    contrastRatio(best, accent) >= 4.5
      ? best
      : (suggestForeground(best, accent, 4.6) ?? best);
  const onSupport = bestText(support).hex;
  return (
    <figure
      className="overflow-hidden rounded-2xl ring-1 ring-black/10"
      style={{ backgroundColor: base, color: text }}
    >
      <figcaption className="sr-only">
        Example page in {palette.name}
      </figcaption>
      <div aria-hidden="true" className="space-y-4 p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">Acme</span>
          <span className="flex gap-3 text-xs">
            <span>Product</span>
            <span>Pricing</span>
          </span>
        </div>
        <div className="space-y-2">
          <p className="text-lg leading-tight font-semibold">
            Build something people love
          </p>
          <p className="text-xs">Everything you need, in one place.</p>
          <span
            className="inline-block rounded-md px-3 py-1.5 text-xs font-medium"
            style={{ backgroundColor: accent, color: onAccent }}
          >
            Get started
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {["Fast", "Secure"].map((title) => (
            <div
              key={title}
              className="rounded-lg p-3"
              style={{ backgroundColor: support, color: onSupport }}
            >
              <p className="text-xs font-semibold">{title}</p>
              <p className="text-[11px]">Works out of the box.</p>
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}

/** A palette card for lists and wizard results. */
export function PaletteCard({ palette }: { palette: Palette }) {
  return (
    <Link
      href={`/colors/brands/${palette.slug}`}
      className="group block space-y-3 rounded-2xl border border-line bg-surface p-4 transition-shadow hover:shadow-md"
    >
      <ProportionBar palette={palette} labelled={false} />
      <span className="block">
        <span className="font-medium text-ink group-hover:underline">
          {palette.name}
        </span>
        <span className="mt-1 block text-sm text-muted">
          {palette.description}
        </span>
      </span>
    </Link>
  );
}
