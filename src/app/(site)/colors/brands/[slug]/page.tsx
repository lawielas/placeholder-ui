import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { paletteToKit } from "@/colors/kit";
import { getPalette, PALETTES } from "@/colors/palettes";
import { AUDIENCES, FEELINGS, INDUSTRIES } from "@/colors/types";
import { CopyValue } from "@/colors/ui/copy-value";
import { PaletteShowcase } from "@/colors/ui/palette-showcase";
import { SectionDial, type DialSection } from "@/colors/ui/section-dial";
import { PaletteCard, paletteRoles, ProportionBar } from "@/colors/ui/swatches";
import { UseKitButton } from "@/colors/ui/use-kit-button";
import { siteConfig } from "@/config/site";
import type { BrandColors } from "@/studio/brand-kit";

export function generateStaticParams() {
  return PALETTES.map((palette) => ({ slug: palette.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/colors/brands/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const palette = getPalette(slug);
  if (!palette) return {};
  const description = `${palette.description} Proportions, why the colors work together and a ready brand kit.`;
  return {
    title: `${palette.name} palette`,
    description,
    alternates: { canonical: `/colors/brands/${slug}` },
    openGraph: {
      title: `${palette.name} palette — ${siteConfig.name}`,
      description,
      url: `/colors/brands/${slug}`,
    },
  };
}

export default function PalettePage({
  params,
}: PageProps<"/colors/brands/[slug]">) {
  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-10">
      <Suspense
        fallback={
          <div
            aria-busy="true"
            className="h-96 animate-pulse rounded-2xl bg-line/70 motion-reduce:animate-none"
          />
        }
      >
        <PaletteDetails params={params} />
      </Suspense>
    </main>
  );
}

const labelOf = (list: readonly { id: string; label: string }[], id: string) =>
  list.find((item) => item.id === id)?.label ?? id;

function kitCssVariables(colors: BrandColors) {
  return Object.entries(colors)
    .map(
      ([token, value]) =>
        `  --brand-${token.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}: ${value};`,
    )
    .join("\n");
}

async function PaletteDetails({
  params,
}: {
  params: PageProps<"/colors/brands/[slug]">["params"];
}) {
  const { slug } = await params;
  const palette = getPalette(slug);
  if (!palette) notFound();

  const kit = paletteToKit(palette);
  const roles = paletteRoles(palette);
  const [base, support, accent, text] = roles.map((role) => role.color);
  const related = PALETTES.filter(
    (p) =>
      p.slug !== palette.slug &&
      p.industries.some((i) => palette.industries.includes(i)),
  ).slice(0, 3);

  const sections: DialSection[] = [
    { id: "overview", label: "Overview" },
    { id: "why", label: "Why these colors" },
    { id: "examples", label: "Live examples" },
    { id: "roles", label: "Color roles" },
    { id: "css", label: "CSS variables" },
    ...(related.length > 0
      ? [{ id: "similar", label: "Similar palettes" }]
      : []),
  ];
  const section = "scroll-mt-24 space-y-4";

  return (
    <div className="grid gap-10 xl:grid-cols-[11rem_minmax(0,1fr)]">
      <aside className="hidden xl:block">
        <SectionDial sections={sections} />
      </aside>

      <div className="min-w-0 space-y-14">
        <header id="overview" className="scroll-mt-24 space-y-6">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link href="/colors" className="hover:text-ink hover:underline">
              Colors
            </Link>
            <span aria-hidden="true" className="mx-2">
              /
            </span>
            <Link
              href="/colors/brands"
              className="hover:text-ink hover:underline"
            >
              Brand palettes
            </Link>
          </nav>

          {/* Drawn in the palette itself: base background, text color, accent rule. */}
          <div
            className="overflow-hidden rounded-3xl ring-1 ring-black/10"
            style={{ backgroundColor: base.hex, color: text.hex }}
          >
            <div className="space-y-4 p-8 sm:p-10">
              <span
                aria-hidden="true"
                className="block h-1.5 w-16 rounded-full"
                style={{ backgroundColor: accent.hex }}
              />
              <h1 className="font-display text-5xl font-semibold tracking-tight sm:text-6xl">
                {palette.name}
              </h1>
              <p className="max-w-xl text-lg">{palette.description}</p>
              <ul aria-label="Feels" className="flex flex-wrap gap-2">
                {palette.feelings.map((f) => (
                  <li
                    key={f}
                    className="rounded-full px-3 py-1 text-sm font-medium ring-1 ring-current"
                  >
                    {labelOf(FEELINGS, f)}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ProportionBar palette={palette} />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <UseKitButton kit={kit} name={palette.name} />
            <Link
              href={`/colors/playground?palette=${palette.slug}`}
              className="text-sm font-medium text-accent-strong underline underline-offset-2"
            >
              Customize in the playground
            </Link>
          </div>
        </header>

        <section
          id="why"
          aria-labelledby="why-title"
          className="grid scroll-mt-24 gap-6 md:grid-cols-2"
        >
          <div className="space-y-3">
            <h2 id="why-title" className="font-display text-2xl font-semibold">
              Why these colors
            </h2>
            <p className="text-ink-soft">{palette.why}</p>
          </div>
          <dl className="grid gap-3 rounded-2xl border border-line bg-surface p-5 text-sm">
            <div>
              <dt className="font-medium text-ink">Feels</dt>
              <dd className="text-ink-soft">
                {palette.feelings
                  .map((f) => labelOf(FEELINGS, f).toLowerCase())
                  .join(", ")}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-ink">Good for</dt>
              <dd className="text-ink-soft">
                {palette.industries
                  .map((i) => labelOf(INDUSTRIES, i).toLowerCase())
                  .join(", ")}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-ink">Speaks to</dt>
              <dd className="text-ink-soft">
                {palette.audiences
                  .map((a) => labelOf(AUDIENCES, a).toLowerCase())
                  .join(", ")}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-ink">Designed for</dt>
              <dd className="text-ink-soft">
                {palette.mode === "light" ? "Light" : "Dark"} first, with the
                other mode made from the same hues
              </dd>
            </div>
          </dl>
        </section>

        <section
          id="examples"
          aria-labelledby="examples-title"
          className={section}
        >
          <h2
            id="examples-title"
            className="font-display text-2xl font-semibold"
          >
            See it on real components
          </h2>
          <PaletteShowcase
            kit={kit}
            support={support.hex}
            defaultMode={palette.mode}
          />
        </section>

        <section id="roles" aria-labelledby="roles-title" className={section}>
          <div className="space-y-1">
            <h2
              id="roles-title"
              className="font-display text-2xl font-semibold"
            >
              Where each color goes
            </h2>
            <p className="text-ink-soft">
              The 60-30-10 idea: one color carries the page, one supports it and
              one is saved for what you want people to do.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {roles.map((role) => (
              <li key={role.id}>
                <Link
                  href={`/colors/${role.color.slug}`}
                  className="group block overflow-hidden rounded-xl border border-line bg-surface transition-shadow hover:border-line-strong hover:shadow-md"
                >
                  <span
                    aria-hidden="true"
                    className="block h-16"
                    style={{ backgroundColor: role.color.hex }}
                  />
                  <span className="block space-y-0.5 p-3 text-sm">
                    <span className="block text-xs font-semibold tracking-wider text-muted uppercase">
                      {role.label}
                      {role.share ? ` · ${role.share}%` : ""}
                    </span>
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-medium text-ink">
                        {role.color.name}
                      </span>
                      <code className="font-mono text-xs text-muted">
                        {role.color.hex}
                      </code>
                    </span>
                    <span className="block text-ink-soft">{role.hint}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="css" aria-labelledby="css-title" className={section}>
          <div className="space-y-1">
            <h2 id="css-title" className="font-display text-2xl font-semibold">
              As CSS variables
            </h2>
            <p className="text-ink-soft">
              The brand kit this palette makes, in light and dark. Every pair
              passes WCAG AA; where a color had to move to pass, it was nudged
              the least it could.
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <CopyValue
              block
              label="Light CSS"
              value={`:root {\n${kitCssVariables(kit.light)}\n}`}
            />
            <CopyValue
              block
              label="Dark CSS"
              value={`.dark {\n${kitCssVariables(kit.dark)}\n}`}
            />
          </div>
        </section>

        {related.length > 0 && (
          <section
            id="similar"
            aria-labelledby="similar-title"
            className={section}
          >
            <h2
              id="similar-title"
              className="font-display text-2xl font-semibold"
            >
              Similar palettes
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <li key={p.slug}>
                  <PaletteCard palette={p} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
