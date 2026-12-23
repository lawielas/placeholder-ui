import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { FEELINGS, INDUSTRIES } from "@/colors/types";
import { PageHeader } from "@/components/layout/page-header";
import { FONT_CATEGORIES, FONT_SETUPS, fontInstallCode } from "@/config/fonts";
import { siteConfig } from "@/config/site";
import { faceStack } from "@/fonts/faces";
import { pairingsWith } from "@/fonts/pairings";
import { FONT_ROLES, fontWeights, getTypeface, requireTypeface, TYPEFACES } from "@/fonts/typefaces";
import { InstallCode } from "@/fonts/ui/install-code";
import { PairingCard } from "@/fonts/ui/pairing-card";
import { UseTypefaceButtons } from "@/fonts/ui/use-typeface-buttons";

export function generateStaticParams() {
  return TYPEFACES.map((typeface) => ({ slug: typeface.id }));
}

export async function generateMetadata({ params }: PageProps<"/fonts/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const typeface = getTypeface(slug);
  if (!typeface) return {};
  const description = `${typeface.summary} How it feels, where it reads well, pairings and install steps.`;
  return {
    title: `${typeface.name} font`,
    description,
    alternates: { canonical: `/fonts/${slug}` },
    openGraph: { title: `${typeface.name} font — ${siteConfig.name}`, description, url: `/fonts/${slug}` },
  };
}

export default function TypefacePage({ params }: PageProps<"/fonts/[slug]">) {
  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-8">
      <Suspense
        fallback={<div aria-busy="true" className="h-96 animate-pulse rounded-2xl bg-line/70 motion-reduce:animate-none" />}
      >
        <TypefaceDetails params={params} />
      </Suspense>
    </main>
  );
}

const labelOf = (list: readonly { id: string; label: string }[], id: string) =>
  list.find((item) => item.id === id)?.label ?? id;

const PANGRAM = "The quick brown fox jumps over the lazy dog";
const PARAGRAPH =
  "Good type is invisible: people read the words, not the letters. Choose a font for the job it does, check it at the size people will read it, and give it room to breathe with a comfortable line length and line height.";

async function TypefaceDetails({ params }: { params: PageProps<"/fonts/[slug]">["params"] }) {
  const { slug } = await params;
  const typeface = getTypeface(slug);
  if (!typeface) notFound();

  const family = faceStack(typeface);
  const weights = fontWeights(typeface);
  const pairings = pairingsWith(typeface.id);
  const similar = typeface.similar.map(requireTypeface);
  const canBody = typeface.roles.includes("body");
  const card = "space-y-2 rounded-2xl border border-line bg-surface p-5";
  const label = "text-xs font-semibold tracking-wider text-muted uppercase";

  return (
    <div className="space-y-12">
      <PageHeader
        breadcrumb={[{ label: "Fonts", href: "/fonts" }, { label: labelOf(FONT_CATEGORIES, typeface.category) }]}
        title={typeface.name}
        description={typeface.summary}
      />

      <section aria-label="Specimen" className="space-y-6 rounded-2xl border border-line bg-surface p-6 sm:p-10">
        <p style={{ fontFamily: family }} className="text-5xl leading-tight text-ink break-words sm:text-7xl">
          {typeface.name}
        </p>
        <p style={{ fontFamily: family }} className="text-2xl leading-snug text-ink-soft break-words sm:text-3xl">
          ABCDEFGHIJKLMNOPQRSTUVWXYZ
          <br />
          abcdefghijklmnopqrstuvwxyz
          <br />
          0123456789 &amp; ?!@#%
        </p>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section aria-labelledby="feel" className={card}>
          <h2 id="feel" className={label}>
            How it feels
          </h2>
          <p className="text-ink">{typeface.personality}</p>
          <ul aria-label="Feelings" className="flex flex-wrap gap-1.5 pt-1">
            {typeface.feelings.map((feeling) => (
              <li key={feeling} className="rounded-full bg-canvas px-2.5 py-0.5 text-xs text-ink-soft">
                {labelOf(FEELINGS, feeling)}
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="jobs" className={card}>
          <h2 id="jobs" className={label}>
            Good for
          </h2>
          <ul className="space-y-1 text-ink">
            {typeface.roles.map((role) => (
              <li key={role}>
                <span className="font-medium">{labelOf(FONT_ROLES, role)}</span>
                <span className="text-ink-soft">: {FONT_ROLES.find((item) => item.id === role)!.hint.toLowerCase()}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-ink-soft">
            Suits {typeface.goodFor.map((industry) => labelOf(INDUSTRIES, industry).toLowerCase()).join(", ")}.
          </p>
        </section>
        <section aria-labelledby="reading" className={card}>
          <h2 id="reading" className={label}>
            Readability
          </h2>
          <p className="text-ink">{typeface.readability}</p>
          <p className="text-sm text-ink-soft">
            <span className="font-medium text-ink">Avoid it for: </span>
            {typeface.avoid}
          </p>
        </section>
      </div>

      <section aria-labelledby="weights" className="space-y-4">
        <h2 id="weights" className="font-display text-xl font-semibold text-ink">
          {weights.length === 1 ? "One weight" : `${weights.length} weights`}
        </h2>
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {weights.map((weight) => (
            <li key={weight} className="flex items-baseline gap-4 px-5 py-3">
              <span className="w-10 shrink-0 font-mono text-xs text-muted">{weight}</span>
              <span style={{ fontFamily: family, fontWeight: weight }} className="truncate text-2xl text-ink">
                {PANGRAM}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sizes" className="space-y-4">
        <h2 id="sizes" className="font-display text-xl font-semibold text-ink">
          {canBody ? "In a paragraph" : "As a heading"}
        </h2>
        <div className="space-y-4 rounded-2xl border border-line bg-surface p-6 text-ink sm:p-8">
          <p
            style={{ fontFamily: family, fontWeight: weights.includes(700) ? 700 : weights.at(-1) }}
            className="text-4xl leading-tight"
          >
            Fonts set the tone before anyone reads a word
          </p>
          {canBody ? (
            <>
              <p style={{ fontFamily: family }} className="max-w-prose text-lg leading-relaxed">
                {PARAGRAPH}
              </p>
              <p style={{ fontFamily: family }} className="max-w-prose text-sm leading-relaxed text-ink-soft">
                {PARAGRAPH}
              </p>
            </>
          ) : (
            <p className="max-w-prose text-ink-soft">
              {typeface.name} is for headings and short lines. Use a body font from its pairings below for paragraphs.
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="kit" className="space-y-3">
        <h2 id="kit" className="font-display text-xl font-semibold text-ink">
          Try it on every component
        </h2>
        <p className="text-ink-soft">
          Add {typeface.name} to your brand kit, and the gallery and the studio preview it. Your colors stay as they are.
        </p>
        <UseTypefaceButtons id={typeface.id} name={typeface.name} body={canBody} />
      </section>

      {pairings.length > 0 && (
        <section aria-labelledby="pairings" className="space-y-4">
          <h2 id="pairings" className="font-display text-xl font-semibold text-ink">
            Pairings with {typeface.name}
          </h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pairings.map((pairing) => (
              <li key={pairing.slug}>
                <PairingCard pairing={pairing} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="install" className="space-y-4">
        <h2 id="install" className="font-display text-xl font-semibold text-ink">
          Install {typeface.name}
        </h2>
        <p className="text-ink-soft">
          Install it once and every component uses it: components inherit your app&apos;s font.{" "}
          <Link href="/docs/fonts" className="font-medium text-accent-strong underline underline-offset-2 hover:no-underline">
            How fonts work here
          </Link>
        </p>
        <InstallCode
          variants={FONT_SETUPS.map((setup) => ({ ...setup, code: fontInstallCode(typeface, setup.id) }))}
        />
      </section>

      <section aria-labelledby="similar" className="space-y-4">
        <h2 id="similar" className="font-display text-xl font-semibold text-ink">
          Similar typefaces
        </h2>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {similar.map((other) => (
            <li key={other.id}>
              <Link
                href={`/fonts/${other.id}`}
                className="group block space-y-1 rounded-2xl border border-line bg-surface p-5 transition-shadow hover:shadow-md"
              >
                <p style={{ fontFamily: faceStack(other) }} className="truncate text-3xl text-ink">
                  {other.name}
                </p>
                <p className="text-sm text-ink-soft group-hover:underline">{other.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
