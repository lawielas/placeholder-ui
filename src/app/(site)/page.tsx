import type { Metadata } from "next";
import Link from "next/link";

import { COLORS, requireColor } from "@/colors/colors";
import { PALETTES, getPalette } from "@/colors/palettes";
import type { Palette } from "@/colors/types";
import { ComponentCard } from "@/components/common/component-card";
import { ColorsSpotlight } from "@/components/marketing/colors-spotlight";
import { HeroDemo } from "@/components/marketing/hero-demo";
import { siteConfig } from "@/config/site";
import { gradientButton } from "@/registry/components/gradient-button/registry";
import { Marquee } from "@/registry/components/marquee/component";
import { getComponent, getComponentSlugs } from "@/registry/lookup";

const componentCount = getComponentSlugs().length;

// A spread of moods for the homepage palette picker.
const spotlightPalettes = [
  "sunday-kitchen",
  "matcha",
  "modern-money",
  "espresso",
].flatMap((slug): Palette[] => {
  const palette = getPalette(slug);
  return palette ? [palette] : [];
});

const steps = [
  {
    title: "Discover",
    text: "Browse a growing collection of polished React components.",
  },
  {
    title: "Customize",
    text: "Tune colors, spacing, type and motion with visual controls.",
  },
  {
    title: "Preview",
    text: "See every change live, on light and dark canvases.",
  },
  {
    title: "Export",
    text: "Copy clean, formatted TSX or JSX with your values baked in.",
  },
  { title: "Own", text: "Paste it into your app. No package, no lock-in." },
];

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const featuredSlugs = [
  "glass-card",
  "aurora-background",
  "tilt-card",
  "glow-border-card",
  "magnetic-button",
  "typewriter-text",
];

const principles = [
  {
    title: "Zero runtime dependencies",
    text: "Exported components need React and Tailwind. Nothing else to install or keep updated.",
  },
  {
    title: "You own the code",
    text: "It's a file in your repo, not a library in node_modules. Change anything.",
  },
  {
    title: "One source of truth",
    text: "The preview and the export come from the same file, so what you see is what you copy.",
  },
  {
    title: "Accessible by default",
    text: "Semantic HTML, visible focus, keyboard support and reduced-motion handling built in.",
  },
];

export default function Home() {
  const featured = featuredSlugs.flatMap((slug) => {
    const entry = getComponent(slug);
    return entry ? [{ slug, definition: entry.definition }] : [];
  });

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[36rem] bg-dots [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[-12rem] left-1/2 h-[28rem] w-[56rem] -translate-x-1/2 rounded-full bg-violet-300/30 blur-3xl site-dark:bg-accent/20"
        />

        <div className="relative mx-auto w-full max-w-7xl px-6 pt-20 pb-16 sm:pt-28">
          <div className="mx-auto max-w-3xl text-center">
            <Link
              href="/colors/wizard"
              className="group inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 py-1 pr-3 pl-1.5 text-xs font-medium text-ink-soft shadow-xs backdrop-blur transition-colors hover:border-line-strong hover:text-ink"
            >
              <span aria-hidden="true" className="flex -space-x-1">
                {["tomato", "marigold", "emerald", "indigo"].map((slug) => (
                  <span
                    key={slug}
                    className="size-3.5 rounded-full ring-2 ring-surface"
                    style={{ backgroundColor: requireColor(slug).hex }}
                  />
                ))}
              </span>
              Not sure about colors? Find yours in 5 questions
              <span
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
              >
                →
              </span>
            </Link>

            <h1 className="mt-6 font-display text-5xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-7xl">
              Your imagination.
              <br />
              <span className="font-serif text-[1.08em] font-normal tracking-normal text-accent italic">
                Your interface.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-lg text-pretty text-muted">
              {siteConfig.description} Customize them visually, then copy the
              source straight into your app.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/components"
                className="rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-on-ink shadow-sm transition-colors hover:bg-ink-soft"
              >
                Explore components
              </Link>
              {siteConfig.links.github ? (
                <a
                  href={siteConfig.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-line bg-surface px-5 py-3 text-sm font-semibold transition-colors hover:border-line-strong"
                >
                  View on GitHub
                </a>
              ) : (
                <Link
                  href="/components/spotlight-card"
                  className="rounded-xl border border-line bg-surface px-5 py-3 text-sm font-semibold transition-colors hover:border-line-strong"
                >
                  Try the studio
                </Link>
              )}
            </div>

            <p className="mt-8 font-mono text-xs text-muted">
              React · TypeScript · Tailwind CSS
            </p>
          </div>

          <div className="mx-auto mt-16 max-w-5xl">
            <HeroDemo
              defaults={gradientButton.defaults}
              presets={gradientButton.presets}
            />
          </div>
        </div>
      </section>

      {/* Every component, scrolling by (our own Marquee) */}
      <section
        aria-label="Component names"
        className="border-y border-line bg-surface py-5"
      >
        <Marquee
          items={getComponentSlugs()
            .map((slug) => getComponent(slug)?.definition.name)
            .filter((name): name is string => Boolean(name))}
          fontSize={20}
          speed={35}
          gap={24}
          textColor="var(--color-ink-soft)"
          separatorColor="var(--color-accent)"
          className="mx-auto max-w-7xl px-6"
        />
      </section>

      {/* Live components */}
      <section className="mx-auto w-full max-w-7xl px-6 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl space-y-3">
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Live, not screenshots
            </h2>
            <p className="text-muted">
              Every card below is the real component. Hover the spotlight, flip
              the switch, then customize any of them.
            </p>
          </div>
          <Link
            href="/components"
            className="text-sm font-medium text-accent hover:underline"
          >
            All {componentCount} components →
          </Link>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {featured.map(({ slug, definition }) => (
            <li key={slug} className="flex min-w-0">
              <ComponentCard
                slug={slug}
                definition={definition}
                className="w-full"
              />
            </li>
          ))}
        </ul>
      </section>

      {/* Colors */}
      <section
        aria-labelledby="colors-title"
        className="border-t border-line bg-surface"
      >
        <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 py-20 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center">
          <div className="space-y-6">
            <h2
              id="colors-title"
              className="font-display text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Colors,{" "}
              <span className="font-serif font-normal text-accent italic">
                with reasons
              </span>
            </h2>
            <p className="text-pretty text-muted">
              Not sure which colors fit your brand? Answer five questions and
              get palettes that suit your industry, audience and mood. Each one
              tells you how much of each color to use, why it works and how it
              feels, and every one passes WCAG AA in light and dark.
            </p>
            <dl className="grid grid-cols-3 gap-4 border-y border-line py-5">
              {[
                { value: COLORS.length, label: "named colors" },
                { value: PALETTES.length, label: "brand palettes" },
                { value: 5, label: "questions to find yours" },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse gap-1">
                  <dt className="text-sm text-muted">{stat.label}</dt>
                  <dd className="font-display text-3xl font-semibold tracking-tight">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/colors/wizard"
                className="rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-on-ink shadow-sm transition-colors hover:bg-ink-soft"
              >
                Help me choose
              </Link>
              <Link
                href="/colors/brands"
                className="rounded-xl border border-line bg-surface px-5 py-3 text-sm font-semibold transition-colors hover:border-line-strong"
              >
                Browse palettes
              </Link>
            </div>
          </div>

          <ColorsSpotlight palettes={spotlightPalettes} />
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto w-full max-w-7xl px-6 py-20">
          <h2 className="max-w-xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            From browsing to{" "}
            <span className="font-serif font-normal text-accent italic">
              shipped
            </span>{" "}
            in under a minute
          </h2>

          <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((step, index) => (
              <li key={step.title} className="space-y-3 bg-surface p-6">
                <span className="font-mono text-xs text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-lg font-semibold">
                  {step.title}
                </h3>
                <p className="text-sm text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Principles */}
      <section className="mx-auto w-full max-w-7xl px-6 py-20">
        <h2 className="max-w-xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Built on a few stubborn principles
        </h2>

        <ul className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {principles.map((principle) => (
            <li
              key={principle.title}
              className="space-y-2 rounded-2xl border border-line bg-surface p-6"
            >
              <h3 className="font-semibold">{principle.title}</h3>
              <p className="text-sm text-muted">{principle.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-7xl px-6">
        <div className="relative overflow-hidden rounded-3xl bg-neutral-950 px-8 py-16 text-center text-white sm:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-dots-dark opacity-60"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-violet-600/40 blur-3xl"
          />
          <div className="relative space-y-6">
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-5xl">
              Stop installing.{" "}
              <span className="font-serif font-normal text-violet-300 italic">
                Start owning.
              </span>
            </h2>
            <p className="mx-auto max-w-lg text-neutral-400">
              Free and open source. No account, no package, no runtime.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/components"
                className="inline-block rounded-xl bg-white px-5 py-3 text-sm font-semibold text-neutral-950 transition-colors hover:bg-neutral-200"
              >
                Browse components
              </Link>
              <Link
                href="/colors"
                className="inline-block rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Find your colors
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
