import type { Metadata } from "next";
import Link from "next/link";

import { CodeBlock, Prose } from "@/components/docs/prose";
import { FONT_CATEGORIES, FONTS, fontInstallCode, getFont } from "@/config/fonts";

export const metadata: Metadata = {
  alternates: { canonical: "/docs/fonts" },
  title: "Install a font",
  description: "Preview fonts in the studio, then install one font for every component: Next.js, Vite or a plain link.",
};

export default function FontsPage() {
  const example = getFont("inter")!;

  return (
    <Prose>
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">Fonts</h1>
      <p className="text-lg text-muted">
        Components use your app&apos;s font. Install one font once, and every component you copy picks it up.
      </p>

      <h2>Why components don&apos;t load fonts</h2>
      <p>
        A component that loads its own font adds a download and a dependency, and two components could end up
        in two different fonts. So none of them set a font: they inherit it from your app, like your own
        text does. Components that need a style, such as monospace, ask for it with Tailwind&apos;s{" "}
        <code>font-mono</code>, which follows your theme.
      </p>

      <h2>Preview a font in the studio</h2>
      <p>
        In any component&apos;s <Link href="/studio">studio</Link>, pick a font from the <strong>Font</strong>{" "}
        menu in the preview toolbar. The preview switches to it, the link you copy keeps it, and the{" "}
        <strong>Font</strong> tab next to the code shows how to install it in your project.
      </p>
      <p>
        Every font is served from this site, never from Google, and your browser downloads one only when you
        pick it.
      </p>

      <h2>Install a font</h2>
      <p>
        Pick the setup that matches your project. Next.js and Vite serve the font from your own site, which is
        faster and keeps your visitors&apos; IP addresses away from Google. These examples use {example.name}.
      </p>

      <h3>Next.js (recommended)</h3>
      <CodeBlock title="app/layout.tsx">{fontInstallCode(example, "next")}</CodeBlock>

      <h3>Vite / React</h3>
      <CodeBlock title="Terminal, src/main.tsx and src/index.css">{fontInstallCode(example, "vite")}</CodeBlock>

      <h3>Plain HTML link</h3>
      <p>
        The quickest setup, but each page view sends the visitor&apos;s IP address to Google, which a German
        court found breaches the GDPR in 2022. Use it for prototypes, or self-host for production.
      </p>
      <CodeBlock title="index.html">{fontInstallCode(example, "html")}</CodeBlock>

      <h2>Choosing a font</h2>
      <p>
        <Link href="/fonts">Fonts</Link> describes each typeface: how it feels, the jobs it does well and where
        to avoid it. <Link href="/fonts/pairings">Pairings</Link> suggests heading and body fonts that work
        together, and either can go in your brand kit so every component previews it.
      </p>

      <h2>Fonts in the studio</h2>
      <p>Any Google Font works with the setups above; these are the ones you can preview:</p>
      <ul>
        {FONT_CATEGORIES.map((category) => (
          <li key={category.id}>
            <strong>{category.label}:</strong>{" "}
            {FONTS.filter((font) => font.category === category.id)
              .map((font) => font.name)
              .join(", ")}
          </li>
        ))}
      </ul>
    </Prose>
  );
}
