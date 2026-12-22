"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A labelled value with a copy button; "Copied" is announced politely.
 * `block` shows a multi-line value (like CSS) in full instead of one
 * truncated line.
 */
export function CopyValue({
  label,
  value,
  block = false,
}: {
  label: string;
  value: string;
  block?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked: the value is on screen to select by hand.
    }
  }

  return (
    <div
      className={`flex justify-between gap-3 rounded-lg border border-line bg-surface px-3 py-2 ${block ? "items-start" : "items-center"}`}
    >
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted">{label}</p>
        {block ? (
          <pre
            tabIndex={0}
            className="mt-1 overflow-x-auto font-mono text-xs leading-relaxed text-ink"
          >
            {value}
          </pre>
        ) : (
          <code className="block truncate font-mono text-sm text-ink">
            {value}
          </code>
        )}
      </div>
      <button
        type="button"
        onClick={copy}
        className="shrink-0 rounded-md border border-line px-2.5 py-1 text-xs font-medium text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
      >
        {copied ? "Copied" : "Copy"} <span className="sr-only">{label}</span>
      </button>
      <span role="status" className="sr-only">
        {copied ? `${label} copied` : ""}
      </span>
    </div>
  );
}
