"use client";

import { useEffect, useRef, useState } from "react";

import type { FontSetup } from "@/config/fonts";
import { Segmented } from "@/studio/toolbar/segmented";

export type InstallVariant = { id: FontSetup; label: string; file: string; code: string };

/**
 * Install steps for each kind of project, with a copy button. The code is
 * built on the server; this only switches between the variants.
 */
export function InstallCode({ variants }: { variants: InstallVariant[] }) {
  const [setup, setSetup] = useState<FontSetup>(variants[0].id);
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const current = variants.find((variant) => variant.id === setup) ?? variants[0];

  async function copy() {
    try {
      await navigator.clipboard.writeText(current.code);
      setStatus("Copied");
    } catch {
      setStatus("Couldn't copy: select the code instead");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 1800);
  }

  return (
    <figure className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
      <figcaption className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 px-4 py-2">
        <Segmented
          tone="dark"
          label="Project type"
          value={setup}
          onChange={setSetup}
          options={variants.map((variant) => ({ value: variant.id, label: variant.label }))}
        />
        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-xs text-neutral-400 sm:inline">{current.file}</span>
          <span role="status" className="text-xs text-neutral-300">
            {status}
          </span>
          <button
            type="button"
            onClick={copy}
            className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-neutral-900 transition-colors hover:bg-neutral-200"
          >
            Copy
          </button>
        </div>
      </figcaption>
      <pre
        tabIndex={0}
        aria-label={`${current.label} install code`}
        className="max-h-[28rem] overflow-auto p-4 font-mono text-[13px] leading-relaxed text-neutral-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-violet-400"
      >
        <code>{current.code}</code>
      </pre>
    </figure>
  );
}
