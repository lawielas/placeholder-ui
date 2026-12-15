import type { ReactNode } from "react";

/** Minimal typography for docs pages (no extra plugin needed). */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-3xl space-y-5 text-[15px] leading-7 text-ink-soft [&_a]:font-medium [&_a]:text-accent [&_a]:underline-offset-4 [&_a:hover]:underline [&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-line/60 [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[13px] [&_:not(pre)>code]:text-ink [&_h2]:pt-6 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-ink [&_h3]:pt-2 [&_h3]:font-semibold [&_h3]:text-ink [&_li]:pl-1 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
      {children}
    </div>
  );
}

/** A code block. Focusable so long lines can be scrolled from the keyboard. */
export function CodeBlock({ title, children }: { title?: string; children: string }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
      {title && (
        <figcaption className="border-b border-neutral-800 px-4 py-2 font-mono text-xs text-neutral-400">
          {title}
        </figcaption>
      )}
      <pre
        tabIndex={0}
        aria-label={title ? `${title} code` : "Code"}
        className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-neutral-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-violet-400"
      >
        <code>{children}</code>
      </pre>
    </figure>
  );
}
