"use client";

import "./globals.css";

/** The last resort, when the root layout itself fails: no header, fonts or theme to rely on. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="grid min-h-screen place-items-center p-6 font-sans">
        <title>Something went wrong</title>
        <main className="max-w-md space-y-4 text-center">
          <h1 className="text-3xl font-semibold tracking-tight">The site didn&apos;t load</h1>
          <p className="text-muted">Something failed on our side. Trying again often works.</p>
          <button
            type="button"
            onClick={() => retry()}
            className="rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-on-ink hover:bg-ink-soft"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
