import type { Metadata } from "next";
import Link from "next/link";

import { CodeBlock, Prose } from "@/components/docs/prose";
import { siteUrl } from "@/config/site-url";

export const metadata: Metadata = {
  alternates: { canonical: "/docs/cli" },
  title: "Command line",
  description: "Install a component, with your settings, using the shadcn CLI.",
};

export default function CliPage() {
  return (
    <Prose>
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">Command line</h1>
      <p className="text-lg text-muted">
        If your project uses the shadcn CLI, one command puts a component in the right folder, with the settings you
        chose in the studio.
      </p>

      <h2>Install a component</h2>
      <p>
        Customize a component, open the <strong>Install</strong> tab next to its code and copy the command for npm, pnpm,
        yarn or bun:
      </p>
      <CodeBlock title="Terminal">{`npx shadcn@latest add "${siteUrl}/r/tabs.json"`}</CodeBlock>
      <p>
        The file lands where your <code>components.json</code> keeps UI components, usually <code>components/ui</code>.
        It&apos;s the same file the studio shows, and it adds no packages. If your project uses JavaScript, the CLI
        converts it.
      </p>

      <h2>Settings travel in the address</h2>
      <p>Anything you changed is in the query, the same way studio links carry it. The rest keeps its default:</p>
      <CodeBlock title="Terminal">{`npx shadcn@latest add "${siteUrl}/r/gradient-button.json?label=Buy+now&borderRadius=999"`}</CodeBlock>
      <p>
        Every value is checked against the component&apos;s rules. One that isn&apos;t valid keeps its default, and the
        CLI tells you which. Keep the quotes: without them, your terminal reads <code>&amp;</code> as the end of the
        command.
      </p>
      <p>
        Uploaded logos are too big for an address, so they&apos;re left out. Copy the code from the{" "}
        <strong>Component</strong> tab to keep yours.
      </p>

      <h2>Give it a short name</h2>
      <p>Add the registry to your project once:</p>
      <CodeBlock title="components.json">{`{
  "registries": {
    "@pui": "${siteUrl}/r/{name}.json"
  }
}`}</CodeBlock>
      <p>Then install by name:</p>
      <CodeBlock title="Terminal">{`npx shadcn@latest add @pui/tabs @pui/dialog`}</CodeBlock>

      <h2>First time with the CLI?</h2>
      <p>
        Run <code>npx shadcn@latest init</code> in your project to create <code>components.json</code>. If you&apos;d
        rather not add a tool, <Link href="/docs/getting-started">copy the file</Link> instead: the result is the same.
      </p>
    </Prose>
  );
}
