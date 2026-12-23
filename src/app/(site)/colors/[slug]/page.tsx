import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import {
  bestText,
  colorFormats,
  distance,
  harmonies,
  nearestStep,
  shades,
} from "@/colors/color-math";
import { COLORS, getColor } from "@/colors/colors";
import { FAMILY_INFO } from "@/colors/families";
import { PALETTES } from "@/colors/palettes";
import { FAMILIES, FEELINGS } from "@/colors/types";
import { CopyValue } from "@/colors/ui/copy-value";
import { ColorCard, PaletteCard } from "@/colors/ui/swatches";
import { siteConfig } from "@/config/site";
import { contrastRatio, formatRatio } from "@/lib/contrast";

export function generateStaticParams() {
  return COLORS.map((color) => ({ slug: color.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/colors/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const color = getColor(slug);
  if (!color) return {};
  const title = `${color.name} ${color.hex}`;
  const description = `${color.description} Shades, colors that go with ${color.name}, accessible text colors and what it makes people feel.`;
  return {
    title,
    description,
    alternates: { canonical: `/colors/${slug}` },
    openGraph: {
      title: `${title} — ${siteConfig.name}`,
      description,
      url: `/colors/${slug}`,
    },
  };
}

export default function ColorPage({ params }: PageProps<"/colors/[slug]">) {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-12 px-6 py-8">
      <Suspense
        fallback={
          <div
            aria-busy="true"
            className="h-96 animate-pulse rounded-2xl bg-line/70 motion-reduce:animate-none"
          />
        }
      >
        <ColorDetails params={params} />
      </Suspense>
    </main>
  );
}

const familyLabel = (id: string) =>
  FAMILIES.find((f) => f.id === id)?.label ?? id;
const feelingLabel = (id: string) =>
  FEELINGS.find((f) => f.id === id)?.label ?? id;

/** The registry color closest to a hex (for harmonies, which land between named colors). */
function closestNamed(hex: string, exclude: string) {
  return COLORS.filter((c) => c.slug !== exclude).sort(
    (a, b) => distance(a.hex, hex) - distance(b.hex, hex),
  )[0];
}

async function ColorDetails({
  params,
}: {
  params: PageProps<"/colors/[slug]">["params"];
}) {
  const { slug } = await params;
  const color = getColor(slug);
  if (!color) notFound();

  const family = FAMILY_INFO[color.family];
  const text = bestText(color.hex);
  const step = nearestStep(color.hex);
  const onWhite = contrastRatio(color.hex, "#FFFFFF");
  const onBlack = contrastRatio(color.hex, "#0C0A09");
  const palettes = PALETTES.filter((p) =>
    [p.base, p.support, p.accent, p.text].includes(color.slug),
  );
  const siblings = COLORS.filter(
    (c) => c.family === color.family && c.slug !== color.slug,
  );

  return (
    <>
      <header className="space-y-3">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/colors" className="hover:text-ink hover:underline">
            Colors
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <span>{familyLabel(color.family)}</span>
        </nav>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-end">
          <div
            className="flex h-40 items-end rounded-3xl p-5 ring-1 ring-edge md:h-52"
            style={{ backgroundColor: color.hex, color: text.hex }}
          >
            {/* Large text: some mid colors reach 3:1 but not 4.5:1 with either black or white. */}
            <p className="font-mono text-2xl font-semibold">{color.hex}</p>
          </div>
          <div className="space-y-3">
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {color.name}
            </h1>
            <p className="text-ink-soft">{color.description}</p>
            <ul aria-label="Feels" className="flex flex-wrap gap-1.5">
              {color.feelings.map((f) => (
                <li
                  key={f}
                  className="rounded-full bg-accent-soft px-3 py-1 text-sm font-medium text-accent-strong"
                >
                  {feelingLabel(f)}
                </li>
              ))}
            </ul>
            <Link
              href={`/colors/playground?color=${color.slug}`}
              className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-on-ink transition-colors hover:bg-ink-soft"
            >
              Customize
              <span className="sr-only">
                {" "}
                {color.name} in the color playground
              </span>
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5">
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
            <p className="text-sm text-muted">
              Opens the playground with {color.name} chosen and colors matched
              to it, to check and make your brand.
            </p>
          </div>
        </div>
      </header>

      <section aria-labelledby="copy" className="space-y-4">
        <h2 id="copy" className="font-display text-2xl font-semibold">
          Copy {color.name}
        </h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {colorFormats(color.hex, color.slug).map((format) => (
            <CopyValue
              key={format.label}
              label={format.label}
              value={format.value}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="shades" className="space-y-4">
        <div className="space-y-1">
          <h2 id="shades" className="font-display text-2xl font-semibold">
            Shades
          </h2>
          <p className="text-ink-soft">
            A 50 to 950 scale in the same hue, for hovers, backgrounds and
            borders. {color.name} sits closest to {step}. &ldquo;Aa&rdquo; shows
            the text color that reads on each shade.
          </p>
        </div>
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-11">
          {shades(color.hex).map((shade) => {
            const best = bestText(shade.hex);
            return (
              <li
                key={shade.step}
                className="overflow-hidden rounded-xl border border-line bg-surface"
              >
                <div
                  className="flex h-16 items-center justify-center text-lg font-semibold"
                  style={{ backgroundColor: shade.hex, color: best.hex }}
                >
                  <span aria-hidden="true">Aa</span>
                </div>
                <div className="px-2 py-1.5 text-xs">
                  <p className="font-medium text-ink">
                    {shade.step}
                    {shade.step === step && (
                      <span className="text-muted"> · closest</span>
                    )}
                  </p>
                  <p className="font-mono text-muted">{shade.hex}</p>
                  <p className="text-muted">
                    {best.hex === "#FFFFFF" ? "White" : "Black"} text,{" "}
                    {formatRatio(best.ratio)}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="readable" className="space-y-4">
        <h2 id="readable" className="font-display text-2xl font-semibold">
          Is it readable?
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            {
              label: `White text on ${color.name}`,
              fg: "#FFFFFF",
              bg: color.hex,
              ratio: onWhite,
            },
            {
              label: `Black text on ${color.name}`,
              fg: "#0C0A09",
              bg: color.hex,
              ratio: onBlack,
            },
            {
              label: `${color.name} text on white`,
              fg: color.hex,
              bg: "#FFFFFF",
              ratio: onWhite,
            },
            {
              label: `${color.name} text on black`,
              fg: color.hex,
              bg: "#0C0A09",
              ratio: onBlack,
            },
          ].map((pair) => (
            <div
              key={pair.label}
              className="flex items-center gap-4 rounded-xl border border-line bg-surface p-3"
            >
              {/* Drawn, not text: these samples show failing pairs on purpose. The ratio is written beside them. */}
              <svg
                aria-hidden="true"
                viewBox="0 0 56 56"
                className="size-14 shrink-0 rounded-lg ring-1 ring-edge"
              >
                <rect width="56" height="56" rx="8" fill={pair.bg} />
                <text
                  x="28"
                  y="36"
                  textAnchor="middle"
                  fontSize="20"
                  fontWeight="600"
                  fill={pair.fg}
                >
                  Aa
                </text>
              </svg>
              <div>
                <p className="font-medium text-ink">{pair.label}</p>
                <p className="text-sm text-ink-soft">
                  {formatRatio(pair.ratio)}:{" "}
                  {pair.ratio >= 4.5
                    ? "passes AA for all text"
                    : pair.ratio >= 3
                      ? "large text and icons only (AA)"
                      : "not readable, avoid"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="feel" className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <h2 id="feel" className="font-display text-2xl font-semibold">
            How {color.name} feels
          </h2>
          <p className="text-ink-soft">{family.associations}</p>
          <p className="text-sm text-muted">
            These are common associations in Western design, not rules. Context,
            culture and personal memory all change how a color reads.
          </p>
        </div>
        <div className="space-y-3 rounded-2xl border border-line bg-surface p-5">
          <h3 className="font-semibold text-ink">In other cultures</h3>
          <p className="text-ink-soft">{family.culture}</p>
        </div>
      </section>

      <section aria-labelledby="pairs" className="space-y-5">
        <div className="space-y-1">
          <h2 id="pairs" className="font-display text-2xl font-semibold">
            Colors that go with {color.name}
          </h2>
          <p className="text-ink-soft">
            Hand-picked companions first, then classic color-wheel partners with
            the closest named color.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {color.companions.map((companion) => (
            <li key={companion}>
              <ColorCard color={getColor(companion)!} />
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {harmonies(color.hex).map((harmony) => (
            <div
              key={harmony.id}
              className="space-y-3 rounded-2xl border border-line bg-surface p-4"
            >
              <div>
                <h3 className="font-semibold text-ink">{harmony.label}</h3>
                <p className="text-sm text-muted">{harmony.hint}</p>
              </div>
              <div
                aria-hidden="true"
                className="flex h-10 overflow-hidden rounded-lg ring-1 ring-edge"
              >
                {[color.hex, ...harmony.colors].map((hex, index) => (
                  <span
                    key={`${hex}-${index}`}
                    className="flex-1"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <ul className="space-y-1 text-sm text-ink-soft">
                {harmony.colors.map((hex) => {
                  const named = closestNamed(hex, color.slug);
                  return (
                    <li key={hex}>
                      <code className="font-mono">{hex}</code>, closest named:{" "}
                      <Link
                        href={`/colors/${named.slug}`}
                        className="font-medium text-ink underline-offset-2 hover:underline"
                      >
                        {named.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {palettes.length > 0 && (
        <section aria-labelledby="in-palettes" className="space-y-4">
          <h2 id="in-palettes" className="font-display text-2xl font-semibold">
            Palettes with {color.name}
          </h2>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {palettes.map((palette) => (
              <li key={palette.slug}>
                <PaletteCard palette={palette} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="family" className="space-y-4">
        <h2 id="family" className="font-display text-2xl font-semibold">
          More {familyLabel(color.family).toLowerCase()}
        </h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {siblings.map((sibling) => (
            <li key={sibling.slug}>
              <ColorCard color={sibling} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
