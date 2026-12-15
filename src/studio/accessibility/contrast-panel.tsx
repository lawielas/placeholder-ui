"use client";

import { useId } from "react";

import {
  checkContrast,
  formatRatio,
  suggestForeground,
} from "@/lib/contrast";
import type { ComponentConfig, ContrastPair } from "@/registry/types";

interface ContrastPanelProps<T extends ComponentConfig> {
  pairs: ContrastPair<T>[];
  config: T;
  onFix: (key: ContrastPair<T>["foreground"], value: string) => void;
}

const KIND_TEXT = {
  text: "Normal text",
  "large-text": "Large text",
  graphic: "UI graphic",
};

function Badge({ pass, label }: { pass: boolean | null; label: string }) {
  if (pass === null) return null;
  return (
    <span
      className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
        pass ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
      }`}
    >
      {label} {pass ? "✓" : "✗"}
      <span className="sr-only">{pass ? " passes" : " fails"}</span>
    </span>
  );
}

/**
 * Live WCAG contrast results for the component's declared color pairs, with
 * a one-click fix that nudges the foreground just far enough to pass AA.
 */
export function ContrastPanel<T extends ComponentConfig>({
  pairs,
  config,
  onFix,
}: ContrastPanelProps<T>) {
  const headingId = useId();
  const active = pairs.filter(
    (pair) => !pair.when || config[pair.when.key] === pair.when.equals,
  );
  if (active.length === 0) return null;

  const results = active.map((pair) => {
    const kind = pair.kind ?? "text";
    const foreground = String(config[pair.foreground]);
    const background = String(config[pair.background]);
    const result = checkContrast(foreground, background, kind !== "text");
    return { pair, kind, foreground, background, ...result };
  });
  const failing = results.filter((result) => !result.aa).length;

  return (
    <div
      role="group"
      aria-labelledby={headingId}
      className="space-y-3 border-t border-line pt-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3
          id={headingId}
          className="text-xs font-semibold tracking-wider text-muted uppercase"
        >
          Contrast
        </h3>
        <span
          className={`text-xs font-medium ${failing ? "text-red-700" : "text-emerald-700"}`}
        >
          {failing ? `${failing} below AA` : "All pass AA"}
        </span>
      </div>

      <ul className="space-y-2">
        {results.map(({ pair, kind, foreground, background, ratio, aa, aaa }) => {
          const target = kind === "text" ? 4.5 : 3;
          const suggestion = aa ? null : suggestForeground(foreground, background, target);

          return (
            <li
              key={pair.label}
              className={`rounded-lg border p-2.5 ${aa ? "border-line" : "border-red-200 bg-red-50/40"}`}
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  // Large-text pairs are sampled at large size (bold ≥ 18.66px),
                  // so the sample shows exactly what is being judged.
                  className={`grid size-9 shrink-0 place-items-center rounded-md border border-line ${
                    kind === "large-text" ? "text-[19px] font-bold" : "text-sm font-semibold"
                  }`}
                  style={{ color: foreground, backgroundColor: background }}
                >
                  {kind === "graphic" ? "●" : "Aa"}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-soft">{pair.label}</p>
                  <p className="text-xs text-muted">
                    <span className="font-mono text-ink-soft">{formatRatio(ratio)}</span>
                    {" · "}
                    {KIND_TEXT[kind]}
                  </p>
                </div>

                <div className="flex shrink-0 gap-1">
                  <Badge pass={aa} label="AA" />
                  <Badge pass={kind === "graphic" ? null : aaa} label="AAA" />
                </div>
              </div>

              {suggestion && (
                <button
                  type="button"
                  aria-label={`Fix ${pair.label}: use ${suggestion}`}
                  onClick={() => onFix(pair.foreground, suggestion)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2 py-1 text-xs font-medium text-ink-soft transition-colors hover:border-accent hover:text-accent"
                >
                  <span
                    aria-hidden="true"
                    className="size-3 rounded-sm border border-line"
                    style={{ backgroundColor: suggestion }}
                  />
                  Fix: use {suggestion}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <p className="text-xs text-muted">
        Checks solid colors only. Gradients, images and overall accessibility
        still need a manual review.
      </p>
    </div>
  );
}
