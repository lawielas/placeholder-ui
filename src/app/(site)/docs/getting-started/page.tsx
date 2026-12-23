import type { Metadata } from "next";
import Link from "next/link";

import { CodeBlock, Prose } from "@/components/docs/prose";

export const metadata: Metadata = {
  alternates: { canonical: "/docs/getting-started" },
  title: "Getting started",
  description: "Add your first customized component to a React app.",
};

export default function GettingStartedPage() {
  return (
    <Prose>
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
        Getting started
      </h1>
      <p className="text-lg text-muted">
        Add a customized component to your app in under a minute.
      </p>

      <h2>Requirements</h2>
      <ul>
        <li>React 18 or newer (Next.js, Vite, Remix and others all work)</li>
        <li>Tailwind CSS v4</li>
      </ul>
      <p>If your project doesn&apos;t use Tailwind yet, add it to your main stylesheet:</p>
      <CodeBlock title="globals.css">{`@import "tailwindcss";`}</CodeBlock>
      <p>
        See the Tailwind docs for the plugin your framework needs
        (<code>@tailwindcss/vite</code> for Vite, <code>@tailwindcss/postcss</code>{" "}
        for Next.js).
      </p>

      <h2>1. Customize a component</h2>
      <p>
        Open any component from the <Link href="/components">library</Link> and
        adjust it. Every change updates the preview, the code and the page URL,
        so <strong>Copy link</strong> shares exactly what you see.
      </p>

      <h2>2. Copy the code</h2>
      <p>
        Choose <strong>TSX</strong> or <strong>JSX</strong>, then{" "}
        <strong>Copy code</strong> or <strong>Download</strong>. (Using the
        shadcn CLI? The <strong>Install</strong> tab gives you{" "}
        <Link href="/docs/cli">one command</Link> instead.) Save it in your
        project, for example:
      </p>
      <CodeBlock title="Project">{`src/
  components/
    ui/
      animated-switch.tsx   ← paste here`}</CodeBlock>

      <h2>3. Use it</h2>
      <p>Your settings are the component&apos;s defaults, so it works with no props:</p>
      <CodeBlock title="app/page.tsx">{`import { AnimatedSwitch } from "@/components/ui/animated-switch";

export default function Page() {
  return <AnimatedSwitch />;
}`}</CodeBlock>
      <p>Every setting is also a prop, so you can override it per use:</p>
      <CodeBlock>{`<AnimatedSwitch label="Dark mode" onColor="#0369A1" />`}</CodeBlock>

      <h2>Notes</h2>
      <h3>Next.js App Router</h3>
      <p>
        Components that use state or event handlers start with{" "}
        <code>&quot;use client&quot;</code>, so you can import them from Server
        Components. The studio shows a <strong>Client component</strong> badge
        for these.
      </p>
      <h3>Lists and real data</h3>
      <p>
        In the studio, lists like tabs or navbar links are rows you add, remove
        and reorder. They&apos;re exported as the component&apos;s defaults. In
        your app, pass real data through the same props, such as{" "}
        <code>items</code>:
      </p>
      <CodeBlock>{`<Navbar
  items={[
    { label: "Docs", href: "/docs" },
    { label: "Pricing", href: "/pricing" },
  ]}
  ctaHref="/signup"
/>`}</CodeBlock>
      <h3>Updating a component</h3>
      <p>
        There&apos;s nothing to upgrade: the code is yours. To pick up a newer
        version, open the component again and copy it.
      </p>
    </Prose>
  );
}
