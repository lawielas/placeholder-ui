import type { Metadata } from "next";
import Link from "next/link";

import { CodeBlock, Prose } from "@/components/docs/prose";

export const metadata: Metadata = {
  alternates: { canonical: "/docs/brand-kit" },
  title: "Brand kit",
  description: "Put your colors, fonts and corners on every component at once.",
};

export default function BrandKitPage() {
  return (
    <Prose>
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">Brand kit</h1>
      <p className="text-lg text-muted">
        Set your colors, corner radius and fonts once. Every component in the gallery and the studio follows, and so does
        the code you copy.
      </p>

      <h2>Get one</h2>
      <ul>
        <li>
          <strong>Have brand colors?</strong> Put them in the <Link href="/colors/playground">playground</Link>. It
          suggests colors to go with them and shows what fails for accessibility, with fixes.
        </li>
        <li>
          <strong>Starting fresh?</strong> Answer <Link href="/colors/wizard">five questions</Link>, or browse the{" "}
          <Link href="/colors/brands">brand palettes</Link>, and choose <strong>Use as my brand kit</strong>.
        </li>
        <li>
          <strong>Know every value?</strong> Turn on the brand kit in the{" "}
          <Link href="/components">component gallery</Link> or the studio, and edit it there.
        </li>
      </ul>

      <h2>What it changes</h2>
      <p>
        A kit has a light and a dark set of six colors (primary, text on primary, surface, text, muted text and border), a
        corner radius, and an optional heading and body font. Each component knows which of its settings follow which
        color. Colors that carry meaning, like the red of an error or the series in a chart, stay as they are.
      </p>
      <p>The kit&apos;s own contrast is checked as you edit, and a pair that fails WCAG AA has a one-click fix.</p>

      <h2>Take it with you</h2>
      <ul>
        <li>
          <strong>Copy CSS variables</strong> for the rest of your app:
          <CodeBlock title="globals.css">{`:root {
  --pui-primary: #6d28d9;
  --pui-surface: #ffffff;
  /* … */
}`}</CodeBlock>
        </li>
        <li>
          <strong>Download .json</strong> to keep it or hand it to someone; <strong>Import .json</strong> loads it back.
        </li>
        <li>
          <strong>Share a studio link.</strong> While the kit is on, it&apos;s part of the address.
        </li>
      </ul>
      <p>The kit is saved in this browser only. Nothing is sent to a server.</p>

      <h2>Fonts</h2>
      <p>
        Components use your app&apos;s font, so a kit&apos;s fonts show in previews and need installing in your app. See{" "}
        <Link href="/docs/fonts">Fonts</Link>.
      </p>
    </Prose>
  );
}
