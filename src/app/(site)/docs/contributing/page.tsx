import type { Metadata } from "next";

import { CodeBlock, Prose } from "@/components/docs/prose";
import { categories } from "@/config/categories";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/docs/contributing" },
  title: "Contributing",
  description: "Build a component for the library.",
};

export default function ContributingPage() {
  return (
    <Prose>
      <h1 className="font-display text-4xl font-semibold tracking-tight text-ink">
        Contributing
      </h1>
      <p className="text-lg text-muted">
        New components are the most valuable contribution. A scaffold command
        and automated checks make adding one quick.
      </p>

      <h2>1. Set up</h2>
      <CodeBlock title="Terminal">{`git clone ${siteConfig.links.github}
cd placeholder-ui
pnpm install
pnpm dev`}</CodeBlock>

      <h2>2. Scaffold a component</h2>
      <CodeBlock title="Terminal">{`pnpm component:create pricing-card --category cards`}</CodeBlock>
      <p>
        Categories: {categories.map((category) => category.id).join(", ")}. The
        scaffold already passes every check. Open{" "}
        <code>/components/pricing-card</code> and build from there.
      </p>

      <h2>3. Build it</h2>
      <p>Each component is two files:</p>
      <ul>
        <li>
          <code>component.tsx</code>: what the studio previews and what users
          copy.
        </li>
        <li>
          <code>registry.ts</code>: name, schema, controls, presets and the
          color pairs to check for contrast.
        </li>
      </ul>
      <h3>The rules</h3>
      <ul>
        <li>
          Import only from <code>react</code>.
        </li>
        <li>
          Keep the <code>@pui-defaults</code> markers around the defaults object.
        </li>
        <li>
          Use static Tailwind classes; pass dynamic values with{" "}
          <code>style</code> or CSS variables.
        </li>
        <li>
          Add <code>&quot;use client&quot;</code> if you use hooks or event
          handlers.
        </li>
        <li>Support the keyboard, show focus, and respect reduced motion.</li>
      </ul>

      <h2>4. Check it</h2>
      <CodeBlock title="Terminal">{`pnpm lint && pnpm typecheck
pnpm test          # registry, export and contrast checks
pnpm test:exports  # builds it in clean Vite and Next.js apps
pnpm test:e2e      # journeys and accessibility scans`}</CodeBlock>

      <h2>5. Open a pull request</h2>
      <p>
        Branch from <code>develop</code>, open the pull request against it, and
        fill in the checklist. The full guide is in{" "}
        <a href={`${siteConfig.links.github}/blob/develop/CONTRIBUTING.md`}>
          CONTRIBUTING.md
        </a>
        .
      </p>
    </Prose>
  );
}
