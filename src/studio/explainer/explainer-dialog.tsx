"use client";

import { useId, useRef } from "react";

import type { Explainer } from "@/registry/types";

import { Diagram } from "./diagrams";

/**
 * "How it works": a button that opens an illustrated walkthrough of what a
 * component does for people (focus, announcements, layout), so developers
 * know what to keep when they change the code.
 */
export function ExplainerButton({ name, explainer }: { name: string; explainer: Explainer }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:text-ink"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" />
        </svg>
        How it works
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto max-h-[min(44rem,calc(100dvh-2rem))] w-[min(40rem,calc(100vw-2rem))] rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/40"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-surface px-6 py-4">
          <div>
            <h2 id={titleId} className="font-display text-lg font-semibold">
              How {name} works
            </h2>
            <p className="mt-1 text-sm text-muted">{explainer.summary}</p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="shrink-0 rounded-md px-2 py-1 text-sm font-medium text-ink-soft hover:bg-canvas"
          >
            Close
          </button>
        </div>

        <ol className="divide-y divide-line">
          {explainer.steps.map((step, index) => (
            <li key={step.title} className="grid grid-cols-1 gap-4 px-6 py-5 sm:grid-cols-[13rem_1fr] sm:items-start">
              <figure className="m-0 rounded-xl border border-line bg-canvas p-2">
                <Diagram kind={step.diagram} />
              </figure>
              {/* min-w-0 lets long code scroll instead of widening the column. */}
              <div className="min-w-0 space-y-2">
                <h3 className="font-display text-base font-semibold">
                  <span className="mr-2 inline-grid size-6 place-items-center rounded-full bg-accent-soft text-xs text-accent-strong">
                    {index + 1}
                  </span>
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-soft">{step.body}</p>
                {step.code && (
                  <pre tabIndex={0} className="overflow-x-auto rounded-lg bg-neutral-950 px-3 py-2 font-mono text-xs leading-relaxed text-neutral-100">
                    <code>{step.code}</code>
                  </pre>
                )}
              </div>
            </li>
          ))}
        </ol>
      </dialog>
    </>
  );
}
