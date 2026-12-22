import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ColorPlayground } from "@/colors/ui/color-playground";
import { siteConfig } from "@/config/site";

const description =
  "Choose a base, support, accent and text color with matches from the registry, see what they mean for accessibility, fix failing pairs in one click and make them your brand kit.";

export const metadata: Metadata = {
  title: "Color playground",
  description,
  alternates: { canonical: "/colors/playground" },
  openGraph: {
    title: `Color playground — ${siteConfig.name}`,
    description,
    url: "/colors/playground",
  },
};

export default function PlaygroundPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-6 py-10">
      <header className="max-w-3xl space-y-3">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/colors" className="hover:text-ink hover:underline">
            Colors
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <span>Playground</span>
        </nav>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Color playground
        </h1>
        <p className="text-lg text-ink-soft">
          Choose a color for each role and we&apos;ll suggest matches for the
          rest. See what your choices mean for the people reading them, fix
          anything that falls short in one click, and try it on real components
          before you make it your brand.
        </p>
      </header>
      {/* The picks come from the link (?color=, ?palette= or each role), so this part renders in the browser. */}
      <Suspense
        fallback={
          <div
            aria-busy="true"
            className="h-[40rem] animate-pulse rounded-2xl bg-line/70 motion-reduce:animate-none"
          />
        }
      >
        <ColorPlayground />
      </Suspense>
    </main>
  );
}
