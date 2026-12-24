import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { FEELINGS, INDUSTRIES } from "@/colors/types";
import { PaletteShowcase } from "@/colors/ui/palette-showcase";
import { paletteRoles } from "@/colors/ui/swatches";
import { PageHeader } from "@/components/layout/page-header";
import { FONT_SETUPS, pairInstallCode } from "@/config/fonts";
import { siteConfig } from "@/config/site";
import { faceStack, pairStyle } from "@/fonts/faces";
import { getPairing, pairingFonts, PAIRINGS, type Pairing } from "@/fonts/pairings";
import { InstallCode } from "@/fonts/ui/install-code";
import { PairingCard, pairingColors } from "@/fonts/ui/pairing-card";
import { UseFontsButton } from "@/fonts/ui/use-fonts-button";

export function generateStaticParams() {
  return PAIRINGS.map((pairing) => ({ slug: pairing.slug }));
}

export async function generateMetadata({ params }: PageProps<"/fonts/pairings/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const pairing = getPairing(slug);
  if (!pairing) return {};
  const { heading, body } = pairingFonts(pairing);
  const fonts = heading.id === body.id ? heading.name : `${heading.name} and ${body.name}`;
  const description = `${fonts}: ${pairing.description} Why they work together, live examples and install steps.`;
  return {
    title: `${pairing.name} font pairing`,
    description,
    alternates: { canonical: `/fonts/pairings/${slug}` },
    openGraph: {
      title: `${pairing.name} font pairing — ${siteConfig.name}`,
      description,
      url: `/fonts/pairings/${slug}`,
    },
  };
}

export default function PairingPage({ params }: PageProps<"/fonts/pairings/[slug]">) {
  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-8">
      <Suspense
        fallback={<div aria-busy="true" className="h-96 animate-pulse rounded-2xl bg-line/70 motion-reduce:animate-none" />}
      >
        <PairingDetails params={params} />
      </Suspense>
    </main>
  );
}

const labelOf = (list: readonly { id: string; label: string }[], id: string) =>
  list.find((item) => item.id === id)?.label ?? id;

/** Other pairings that share the most feelings and industries. */
function related(pairing: Pairing) {
  const score = (other: Pairing) =>
    other.feelings.filter((feeling) => pairing.feelings.includes(feeling)).length +
    other.industries.filter((industry) => pairing.industries.includes(industry)).length;
  return PAIRINGS.filter((other) => other.slug !== pairing.slug)
    .map((other) => ({ other, score: score(other) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ other }) => other);
}

async function PairingDetails({ params }: { params: PageProps<"/fonts/pairings/[slug]">["params"] }) {
  const { slug } = await params;
  const pairing = getPairing(slug);
  if (!pairing) notFound();

  const { heading, body } = pairingFonts(pairing);
  const { palette, kit, colors } = pairingColors(pairing);
  const fonts = { heading: heading.id, body: body.id };
  const support = paletteRoles(palette)[1].color;
  const same = heading.id === body.id;
  const pair = pairStyle(heading, body);
  const others = related(pairing);

  return (
    <div className="space-y-12">
      <PageHeader
        breadcrumb={[
          { label: "Fonts", href: "/fonts" },
          { label: "Pairings", href: "/fonts/pairings" },
        ]}
        title={pairing.name}
        description={
          same ? (
            <>
              <Link href={`/fonts/${heading.id}`} className="font-medium text-ink underline underline-offset-2">
                {heading.name}
              </Link>{" "}
              for headings and body text.
            </>
          ) : (
            <>
              <Link href={`/fonts/${heading.id}`} className="font-medium text-ink underline underline-offset-2">
                {heading.name}
              </Link>{" "}
              for headings,{" "}
              <Link href={`/fonts/${body.id}`} className="font-medium text-ink underline underline-offset-2">
                {body.name}
              </Link>{" "}
              for body text.
            </>
          )
        }
      />

      <section
        aria-label="Specimen"
        {...pair}
        style={{ ...pair.style, background: colors.surface, color: colors.text, borderRadius: kit.radius + 8 }}
        className="space-y-5 border border-line p-6 sm:p-10"
      >
        <p className="text-sm font-medium tracking-wide uppercase" style={{ color: colors.muted }}>
          {pairing.name}
        </p>
        <h2 style={{ fontWeight: pairing.headingWeight }} className="max-w-3xl text-4xl leading-[1.1] sm:text-6xl">
          {pairing.description}
        </h2>
        <p className="max-w-prose text-lg leading-relaxed">{pairing.why}</p>
        <p className="max-w-prose text-sm leading-relaxed" style={{ color: colors.muted }}>
          Set in {same ? heading.name : `${heading.name} and ${body.name}`}, on the {palette.name} palette.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <section aria-labelledby="mood" className="space-y-2 rounded-2xl border border-line bg-surface p-5">
          <h2 id="mood" className="text-xs font-semibold tracking-wider text-muted uppercase">
            Feels
          </h2>
          <ul className="flex flex-wrap gap-1.5">
            {pairing.feelings.map((feeling) => (
              <li key={feeling} className="rounded-full bg-canvas px-2.5 py-0.5 text-sm text-ink-soft">
                {labelOf(FEELINGS, feeling)}
              </li>
            ))}
          </ul>
          <p className="text-sm text-ink-soft">
            Suits {pairing.industries.map((industry) => labelOf(INDUSTRIES, industry).toLowerCase()).join(", ")}.
          </p>
        </section>
        {(same ? [heading] : [heading, body]).map((font) => (
          <Link
            key={font.id}
            href={`/fonts/${font.id}`}
            className="group space-y-2 rounded-2xl border border-line bg-surface p-5 transition-shadow hover:shadow-md"
          >
            <p className="text-xs font-semibold tracking-wider text-muted uppercase">
              {same ? "Headings and body" : font.id === heading.id ? "Headings" : "Body text"}
            </p>
            <p style={{ fontFamily: faceStack(font) }} className="truncate text-3xl text-ink">
              {font.name}
            </p>
            <p className="text-sm text-ink-soft group-hover:underline">{font.summary}</p>
          </Link>
        ))}
      </div>

      <section aria-labelledby="examples" className="space-y-4">
        <h2 id="examples" className="font-display text-xl font-semibold text-ink">
          On real components
        </h2>
        <div {...pair}>
          <PaletteShowcase kit={{ ...kit, fonts }} support={support.hex} defaultMode={palette.mode} />
        </div>
      </section>

      <section aria-labelledby="kit" className="space-y-3">
        <h2 id="kit" className="font-display text-xl font-semibold text-ink">
          Make it your brand kit
        </h2>
        <p className="text-ink-soft">
          The gallery and the studio will preview every component in these fonts, and the studio&apos;s Font tab gives
          you the install steps.
        </p>
        <UseFontsButton fonts={fonts} name={pairing.name} paletteKit={kit} paletteName={palette.name} />
      </section>

      <section aria-labelledby="install" className="space-y-4">
        <h2 id="install" className="font-display text-xl font-semibold text-ink">
          Install {same ? heading.name : "both fonts"}
        </h2>
        <InstallCode
          variants={FONT_SETUPS.map((setup) => ({ ...setup, code: pairInstallCode(heading, body, setup.id) }))}
        />
      </section>

      {others.length > 0 && (
        <section aria-labelledby="more" className="space-y-4">
          <h2 id="more" className="font-display text-xl font-semibold text-ink">
            Similar pairings
          </h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {others.map((other) => (
              <li key={other.slug}>
                <PairingCard pairing={other} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
