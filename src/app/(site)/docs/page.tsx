import type { Metadata } from "next";
import Link from "next/link";

import { Prose } from "@/components/docs/prose";
import { docsPages } from "@/config/docs";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/docs" },
  title: "Docs",
  description: `How ${siteConfig.name} works and how to use its components.`,
};

export default function DocsPage() {
  return (
    <Prose>
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
        Documentation
      </h1>
      <p className="text-lg text-muted">
        {siteConfig.name} is a component studio, not a component library. You
        don&apos;t install anything: you customize a component, copy its source,
        and own it from then on.
      </p>

      <h2>How it works</h2>
      <ol>
        <li>
          <strong>Discover.</strong> Browse or search the{" "}
          <Link href="/components">components</Link>.
        </li>
        <li>
          <strong>Customize.</strong> Change colors, spacing, type and behavior
          in the studio. The contrast checker flags text that would be hard to
          read.
        </li>
        <li>
          <strong>Preview.</strong> The preview runs in an isolated frame. Try
          the tablet and mobile widths, and the light and dark canvases.
        </li>
        <li>
          <strong>Export.</strong> Copy or download the code as TSX or JSX. Your
          settings become the component&apos;s defaults.
        </li>
        <li>
          <strong>Own.</strong> Paste the file into your project and change
          anything you like.
        </li>
      </ol>

      <h2>Principles</h2>
      <ul>
        <li>
          <strong>Zero runtime dependencies.</strong> Components need React and
          Tailwind CSS, nothing else.
        </li>
        <li>
          <strong>What you see is what you copy.</strong> The preview and the
          export come from the same source file, and CI checks they render the
          same.
        </li>
        <li>
          <strong>Accessible by default.</strong> Semantic HTML, keyboard
          support, visible focus and reduced-motion handling.
        </li>
      </ul>

      <h2>Next steps</h2>
      <ul>
        <li>
          <Link href="/docs/getting-started">Getting started</Link>: requirements
          and adding your first component.
        </li>
        {docsPages.slice(2).map((page) => (
          <li key={page.href}>
            <Link href={page.href}>{page.label}</Link>: {page.description}
          </li>
        ))}
      </ul>
    </Prose>
  );
}
