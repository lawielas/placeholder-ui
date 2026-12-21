"use client";

import { useState, type KeyboardEvent } from "react";

/**
 * Text and number fields keep a local draft so people can pass through
 * invalid states while typing (an empty label, "1" on the way to "16").
 * Valid drafts are committed immediately; invalid ones show an error and
 * the preview keeps the last valid value.
 */

type Validate<V> = (value: V) => string | null;

const fieldClass =
  "w-full rounded-lg border bg-surface px-3 py-2 text-sm text-ink shadow-xs transition-colors focus-visible:outline-2";

const validClass =
  "border-line hover:border-line-strong focus-visible:border-accent focus-visible:outline-accent/20";

const invalidClass =
  "border-red-500 focus-visible:border-red-500 focus-visible:outline-red-500/20";

function useDraft(committed: string) {
  const [draft, setDraft] = useState(committed);
  const [error, setError] = useState<string | null>(null);
  const [synced, setSynced] = useState(committed);

  // Presets, resets and valid commits change the committed value from
  // outside; adopt it (React's "adjust state during render" pattern).
  if (committed !== synced) {
    setSynced(committed);
    setDraft(committed);
    setError(null);
  }

  function revert() {
    setDraft(committed);
    setError(null);
  }

  return { draft, setDraft, error, setError, revert };
}

function FieldError({ id, error }: { id: string; error: string | null }) {
  return (
    <p id={id} aria-live="polite" className="text-xs text-red-600 empty:hidden">
      {error ?? ""}
    </p>
  );
}

function describedBy(...ids: (string | false | undefined)[]) {
  return ids.filter(Boolean).join(" ") || undefined;
}

interface TextFieldProps {
  id: string;
  value: string;
  multiline?: boolean;
  descriptionId?: string;
  validate: Validate<string>;
  onCommit: (value: string) => void;
}

export function TextField({
  id,
  value,
  multiline,
  descriptionId,
  validate,
  onCommit,
}: TextFieldProps) {
  const { draft, setDraft, error, setError, revert } = useDraft(value);
  const errorId = `${id}-error`;

  function change(next: string) {
    setDraft(next);
    const message = validate(next);
    setError(message);
    if (!message) onCommit(next);
  }

  function keyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && error) {
      event.preventDefault();
      revert();
    }
  }

  const shared = {
    id,
    value: draft,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy(descriptionId, error ? errorId : undefined),
    onBlur: () => error && revert(),
    onKeyDown: keyDown,
    className: `${fieldClass} ${error ? invalidClass : validClass}`,
  };

  return (
    <div className="space-y-1.5">
      {multiline ? (
        <textarea
          {...shared}
          rows={3}
          onChange={(e) => change(e.target.value)}
          className={`${shared.className} resize-y`}
        />
      ) : (
        <input
          {...shared}
          type="text"
          onChange={(e) => change(e.target.value)}
        />
      )}
      <FieldError id={errorId} error={error} />
    </div>
  );
}

interface NumberFieldProps {
  id: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  label?: string;
  descriptionId?: string;
  compact?: boolean;
  validate: Validate<number>;
  onCommit: (value: number) => void;
}

/** Clamp into range and snap to the nearest step from `min`. */
export function normalizeNumber(
  value: number,
  min: number,
  max: number,
  step: number,
) {
  const clamped = Math.min(max, Math.max(min, value));
  let snapped = min + Math.round((clamped - min) / step) * step;
  // Rounding up can overshoot max; fall back to the highest step within range.
  if (snapped > max) snapped -= step;
  const decimals = (String(step).split(".")[1] ?? "").length;
  return Number(snapped.toFixed(decimals));
}

export function NumberField({
  id,
  value,
  min,
  max,
  step,
  unit = "",
  label,
  descriptionId,
  compact,
  validate,
  onCommit,
}: NumberFieldProps) {
  const { draft, setDraft, error, setError, revert } = useDraft(String(value));
  const errorId = `${id}-error`;
  // Units may carry a leading space for screen readers ("6 letters").
  const shownUnit = unit.trim();

  function parse(raw: string) {
    return raw.trim() === "" ? NaN : Number(raw);
  }

  function change(raw: string) {
    setDraft(raw);
    const next = parse(raw);
    const message = Number.isFinite(next) ? validate(next) : "Enter a number.";
    setError(message);
    if (!message) onCommit(next);
  }

  function blur() {
    if (!error) return;
    const next = parse(draft);
    if (!Number.isFinite(next)) return revert();

    const normalized = normalizeNumber(next, min, max, step);
    if (validate(normalized)) return revert();

    setDraft(String(normalized));
    setError(null);
    onCommit(normalized);
  }

  return (
    <div className={compact ? "relative" : "space-y-1.5"}>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={label}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(
            descriptionId,
            error ? errorId : undefined,
          )}
          onChange={(e) => change(e.target.value)}
          onBlur={blur}
          onKeyDown={(event) => {
            if (event.key === "Escape" && error) {
              event.preventDefault();
              revert();
            }
          }}
          className={
            compact
              ? `rounded-md border bg-canvas py-0.5 pl-1.5 text-right font-mono text-xs text-ink-soft tabular-nums [appearance:textfield] focus-visible:outline-2 [&::-webkit-inner-spin-button]:appearance-none ${error ? invalidClass : "border-transparent hover:border-line focus-visible:border-accent focus-visible:outline-accent/20"}`
              : `${fieldClass} ${error ? invalidClass : validClass}`
          }
          // Room for the unit, sized to its length (compact uses a monospace font).
          style={
            compact
              ? {
                  width: `calc(3.25rem + ${shownUnit.length}ch)`,
                  paddingRight: `calc(0.6rem + ${shownUnit.length}ch)`,
                }
              : shownUnit
                ? { paddingRight: `calc(1.25rem + ${shownUnit.length}ch)` }
                : undefined
          }
        />
        {shownUnit && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted ${compact ? "right-1.5 font-mono text-xs" : "right-3 text-sm"}`}
          >
            {shownUnit}
          </span>
        )}
      </div>
      {compact ? (
        error && (
          <p
            id={errorId}
            aria-live="polite"
            className="absolute top-full right-0 z-10 mt-1 rounded-md bg-red-600 px-2 py-1 text-xs whitespace-nowrap text-white shadow"
          >
            {error}
          </p>
        )
      ) : (
        <FieldError id={errorId} error={error} />
      )}
    </div>
  );
}
