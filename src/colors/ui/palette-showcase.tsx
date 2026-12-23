"use client";

import Link from "next/link";
import { useState } from "react";

import { heroSection } from "@/registry/components/hero-section/registry";
import { statCard } from "@/registry/components/stat-card/registry";
import { usageMeter } from "@/registry/components/usage-meter/registry";
import type { AnyComponentDefinition, ComponentConfig } from "@/registry/types";
import {
  brandValues,
  encodeKit,
  type BrandKit,
  type BrandMode,
} from "@/studio/brand-kit";

import { contrastRatio, suggestForeground } from "@/lib/contrast";

import { mixHex } from "../color-math";

/**
 * Real PlaceholderUI components drawn in the palette's brand kit, in light
 * or dark, so you can judge the colors on an interface rather than swatches.
 * Each one links to its studio with this kit already applied.
 */

type Example = {
  definition: AnyComponentDefinition;
  /** Settings for the example, on top of the kit (headings fit this page's outline). */
  props?: ComponentConfig;
};

const HERO: Example = {
  definition: heroSection,
  props: { headingLevel: "h2" },
};
const STAT: Example = { definition: statCard };
const METER: Example = { definition: usageMeter };
const ALL = [HERO, STAT, METER];

// Status colors aren't part of a brand kit; nudge them so they read on this palette's surface.
const STATUS_KEYS = [
  "positiveColor",
  "negativeColor",
  "warnColor",
  "dangerColor",
  "errorColor",
];

function Render({
  example,
  kit,
  mode,
}: {
  example: Example;
  kit: BrandKit;
  mode: BrandMode;
}) {
  const { definition } = example;
  const Component = definition.component;
  const props: ComponentConfig = {
    ...definition.defaults,
    ...brandValues(definition, kit, mode),
    ...example.props,
  };
  for (const key of STATUS_KEYS) {
    const value = props[key];
    if (
      typeof value === "string" &&
      contrastRatio(value, kit[mode].surface) < 4.5
    ) {
      props[key] = suggestForeground(value, kit[mode].surface, 4.6) ?? value;
    }
  }
  return <Component {...props} />;
}

export function PaletteShowcase({
  kit,
  support,
  defaultMode,
}: {
  kit: BrandKit;
  support: string;
  defaultMode: BrandMode;
}) {
  const [mode, setMode] = useState<BrandMode>(defaultMode);
  const colors = kit[mode];
  const kitParam = encodeKit(kit);
  // The support color sets the band in the mode it was chosen for; the other mode gets a quiet tint.
  const band =
    mode === defaultMode ? support : mixHex(colors.surface, colors.text, 0.08);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-ink-soft">
          These are live components with the palette&apos;s brand kit applied.
          Try them, or open any one in the studio.
        </p>
        <div
          role="group"
          aria-label="Show in"
          className="inline-flex rounded-lg border border-line bg-surface p-0.5"
        >
          {(["light", "dark"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-ink-soft aria-pressed:bg-ink aria-pressed:text-on-ink"
            >
              {value === "light" ? "Light" : "Dark"}
            </button>
          ))}
        </div>
      </div>

      <div
        data-mode={mode}
        className="overflow-hidden rounded-3xl ring-1 ring-edge"
        style={{ backgroundColor: colors.surface, color: colors.text }}
      >
        <Render example={HERO} kit={kit} mode={mode} />
        {/* One band in the support color, holding two everyday pieces. */}
        <div
          className="grid grid-cols-1 gap-4 px-5 py-8 sm:px-8 md:grid-cols-2"
          style={{ backgroundColor: band }}
        >
          <div className="min-w-0 [&>*]:h-full [&>*]:w-full [&>*]:max-w-none">
            <Render example={STAT} kit={kit} mode={mode} />
          </div>
          <div
            className="flex min-w-0 items-center p-5"
            style={{
              backgroundColor: colors.surface,
              borderRadius: kit.radius + 4,
            }}
          >
            <div className="w-full">
              <Render example={METER} kit={kit} mode={mode} />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2.5 pt-2">
        <p id="open-in-studio" className="text-sm font-medium text-ink">
          Customize any of them with these colors
        </p>
        <ul aria-labelledby="open-in-studio" className="flex flex-wrap gap-2">
          {ALL.map(({ definition }) => (
            <li key={definition.id}>
              <Link
                href={`/components/${definition.id}?kit=${kitParam}`}
                className="group inline-flex items-center gap-1.5 rounded-full border border-line bg-surface py-1.5 pr-2.5 pl-3.5 text-sm font-medium text-ink shadow-xs transition-colors hover:border-accent hover:bg-accent-soft hover:text-accent-strong"
              >
                {definition.name}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="size-3.5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent-strong motion-reduce:transition-none"
                >
                  <path
                    d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
