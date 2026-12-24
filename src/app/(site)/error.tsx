"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-20 sm:py-28">
      <h1 className="font-display text-4xl font-semibold tracking-tight text-balance">This page didn&apos;t load</h1>
      <p className="mt-4 max-w-xl text-lg text-pretty text-muted">
        Something failed while showing it. Your settings are in the page address, so trying again keeps them.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-on-ink transition-colors hover:bg-ink-soft"
        >
          Try again
        </button>
        <Link
          href="/components"
          className="rounded-xl border border-line bg-surface px-5 py-3 text-sm font-semibold transition-colors hover:border-line-strong"
        >
          All components
        </Link>
      </div>
      {digest && (
        <p className="mt-8 text-sm text-muted">
          Error reference: <code className="font-mono">{digest}</code>
        </p>
      )}
    </main>
  );
}
