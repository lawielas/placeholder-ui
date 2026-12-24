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

const KINDS = {
  text: {
    name: "Normal text",
    rule: "Needs 4.5:1 for AA and 7:1 for AAA.",
  },
  "large-text": {
    name: "Large text",
    rule: "Large text (24px, or 19px bold) needs 3:1 for AA and 4.5:1 for AAA.",
  },
  graphic: {
    name: "UI graphic",
    rule: "Icons, controls and state indicators need 3:1 against what's next to them (WCAG 1.4.11).",
  },
};

/**
 * Compact, always-visible WCAG contrast results. Each pair is a chip with a
 * hover/focus hint explaining the result; failing pairs get a one-click fix
 * that nudges the foreground just far enough to pass AA.
 */
export function ContrastPanel<T extends ComponentConfig>({
  pairs,
  config,
  onFix,
}: ContrastPanelProps<T>) {
  const baseId = useId();
  const active = pairs.filter(
    (pair) => !pair.when || config[pair.when.key] === pair.when.equals,
  );
  if (active.length === 0) return null;

  const results = active.map((pair, index) => {
    const kind = pair.kind ?? "text";
    const foreground = String(config[pair.foreground]);
    const background = String(config[pair.background]);
    const result = checkContrast(foreground, background, kind !== "text");
    const suggestion = result.aa
      ? null
      : suggestForeground(foreground, background, kind === "text" ? 4.5 : 3);
    return { pair, kind, foreground, background, suggestion, hintId: `${baseId}-hint-${index}`, ...result };
  });
  const failing = results.filter((result) => !result.aa);

  return (
    <div role="group" aria-labelledby={`${baseId}-heading`} className="relative space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3
          id={`${baseId}-heading`}
          className="text-xs font-semibold tracking-wider text-muted uppercase"
        >
          Contrast
        </h3>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            failing.length ? "bg-danger-soft text-danger" : "bg-success-soft text-success"
          }`}
        >
          {failing.length ? `${failing.length} below AA` : "All pass AA"}
        </span>
      </div>

      <ul className="flex flex-wrap gap-1.5">
        {results.map(({ pair, kind, foreground, background, ratio, aa, aaa, suggestion, hintId }) => (
          <li key={pair.label} className="group/chip">
            <button
              type="button"
              aria-describedby={hintId}
              className={`flex cursor-help items-center gap-1.5 rounded-lg border py-1 pr-2 pl-1 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                aa ? "border-line bg-surface hover:border-line-strong" : "border-danger-line bg-danger-soft/60 hover:border-danger-line"
              }`}
            >
              <span
                aria-hidden="true"
                // Large-text pairs are sampled at large size, so the sample
                // shows exactly what is being judged.
                className={`grid size-6 shrink-0 place-items-center rounded border border-line ${
                  kind === "large-text" ? "text-[19px] leading-none font-bold" : "text-[11px] font-semibold"
                }`}
                style={{ color: foreground, backgroundColor: background }}
              >
                {kind === "graphic" ? "●" : "A"}
              </span>
              <span className="font-mono text-ink-soft">{formatRatio(ratio)}</span>
              <span aria-hidden="true" className={aa ? "text-success" : "text-danger"}>
                {aa ? "✓" : "✗"}
              </span>
              <span className="sr-only">
                {pair.label}, {aa ? "passes" : "fails"} AA
              </span>
            </button>

            {/* Hint: shown on hover or keyboard focus, read via aria-describedby. */}
            <div
              id={hintId}
              role="tooltip"
              className="pointer-events-none invisible absolute inset-x-0 top-full z-30 mt-2 space-y-1.5 rounded-xl border border-line bg-surface p-3 text-xs text-ink-soft opacity-0 shadow-lg transition-opacity duration-150 group-hover/chip:visible group-hover/chip:opacity-100 group-has-[:focus-visible]/chip:visible group-has-[:focus-visible]/chip:opacity-100 motion-reduce:transition-none"
            >
              <p className="font-semibold text-ink">{pair.label}</p>
              <p>
                <span className="font-mono">{formatRatio(ratio)}</span> · {KINDS[kind].name}.{" "}
                {aa
                  ? kind === "graphic"
                    ? "Passes WCAG 1.4.11."
                    : aaa
                      ? "Passes AA and AAA."
                      : "Passes AA; AAA needs more contrast."
                  : "Fails AA, so some people won't be able to read it."}
              </p>
              <p className="text-muted">{KINDS[kind].rule}</p>
              {suggestion && (
                <p>
                  Suggested: <span className="font-mono text-ink">{suggestion}</span>, the closest color that passes.
                </p>
              )}
              <p className="text-muted">Checks solid colors only; gradients and images need a manual look.</p>
            </div>
          </li>
        ))}
      </ul>

      {failing.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {failing.map(({ pair, suggestion }) =>
            suggestion ? (
              <button
                key={pair.label}
                type="button"
                aria-label={`Fix ${pair.label}: use ${suggestion}`}
                onClick={() => onFix(pair.foreground, suggestion)}
                className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2 py-1 text-xs font-medium text-ink-soft transition-colors hover:border-accent hover:text-accent"
              >
                <span
                  aria-hidden="true"
                  className="size-3 rounded-sm border border-line"
                  style={{ backgroundColor: suggestion }}
                />
                Fix {pair.label}
              </button>
            ) : null,
          )}
        </div>
      )}
    </div>
  );
}
