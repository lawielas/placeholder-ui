"use client";

import Link from "next/link";
import { useId, useRef, useState, type ChangeEvent, type RefObject } from "react";

import { FONT_CATEGORIES, FONTS } from "@/config/fonts";
import { checkContrast, formatRatio, suggestForeground } from "@/lib/contrast";

import {
  COLOR_TOKENS,
  DEFAULT_KIT,
  kitCss,
  kitFonts,
  parseKit,
  type BrandFonts,
  type BrandKit,
  type BrandMode,
  type ColorToken,
} from "./brand-kit";
import { setBrandKit, setPreviewMode, useBrandKit, usePreviewMode } from "./brand-kit-store";
import { Segmented } from "./toolbar/segmented";

// The pairs that must stay readable, per mode.
const COLOR_LABEL = Object.fromEntries(COLOR_TOKENS.map(({ token, label }) => [token, label.toLowerCase()])) as Record<ColorToken, string>;

// Primary is checked first: fixing it changes the background of "On primary".
const CHECKS: { label: string; foreground: ColorToken; background: ColorToken; graphic?: boolean }[] = [
  { label: "Primary on surface", foreground: "primary", background: "surface", graphic: true },
  { label: "On primary", foreground: "onPrimary", background: "primary" },
  { label: "Text", foreground: "text", background: "surface" },
  { label: "Muted text", foreground: "muted", background: "surface" },
];

type Check = (typeof CHECKS)[number];
type ModeColors = BrandKit[BrandMode];

const target = (check: Check) => (check.graphic ? 3 : 4.5);
const passes = (colors: ModeColors, check: Check) =>
  checkContrast(colors[check.foreground], colors[check.background], check.graphic === true).aa;

/** The closest foreground that passes, keeping the hue (null if it already passes). */
function fixFor(colors: ModeColors, check: Check) {
  if (passes(colors, check)) return null;
  // A little past the line, so other checkers' rounding can't call it a fail.
  return suggestForeground(colors[check.foreground], colors[check.background], target(check) + 0.1);
}

/** Fix every failing check in order, so later checks see earlier fixes. */
export function fixAll(colors: ModeColors): ModeColors {
  let next = { ...colors };
  for (const check of CHECKS) {
    const fix = fixFor(next, check);
    if (fix) next = { ...next, [check.foreground]: fix };
  }
  return next;
}

export const failingChecks = (colors: ModeColors) => CHECKS.filter((check) => !passes(colors, check));

const sameKit = (a: BrandKit, b: BrandKit) => JSON.stringify(a) === JSON.stringify(b);

/** A row of the kit's colors, as a quick visual of what's set. */
export function KitSwatches({ kit, mode = "light", size = 18 }: { kit: BrandKit; mode?: BrandMode; size?: number }) {
  return (
    <span aria-hidden="true" className="inline-flex -space-x-1.5">
      {(["primary", "surface", "text", "muted", "border"] as const).map((token) => (
        <span
          key={token}
          className="rounded-full border-2 border-white shadow-sm ring-1 ring-edge"
          style={{ width: size, height: size, backgroundColor: kit[mode][token] }}
        />
      ))}
    </span>
  );
}

function OnOffSwitch({ enabled, label }: { enabled: boolean; label: string }) {
  const { kit } = useBrandKit();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={() => setBrandKit({ kit, enabled: !enabled })}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        enabled ? "bg-accent" : "bg-line-strong"
      }`}
    >
      <span className={`inline-block size-5 rounded-full bg-white shadow transition-transform motion-reduce:transition-none ${enabled ? "translate-x-5.5" : "translate-x-0.5"}`} />
    </button>
  );
}

/**
 * The brand kit editor (a modal dialog): six colors per mode, a corner
 * radius, live contrast checks, and export as CSS variables or .json.
 */
function BrandKitDialog({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const { kit, enabled } = useBrandKit();
  const [mode, setMode] = useState<BrandMode>("light");
  const [status, setStatus] = useState("");
  // The kit before a full reset, so it can be undone.
  const [beforeReset, setBeforeReset] = useState<BrandKit | null>(null);

  const update = (next: BrandKit) => {
    setBeforeReset(null);
    setBrandKit({ kit: next, enabled });
  };
  const setColors = (next: ModeColors) => update({ ...kit, [mode]: next });
  const setColor = (token: ColorToken, value: string) => update({ ...kit, [mode]: { ...kit[mode], [token]: value.toUpperCase() } });

  async function copyCss() {
    try {
      await navigator.clipboard.writeText(kitCss(kit));
      setStatus("CSS variables copied");
    } catch {
      setStatus("Couldn't copy. Use Download instead.");
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(kit, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "brand-kit.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || file.size > 10_000) return setStatus("That file isn't a brand kit.");
    try {
      const imported = parseKit(JSON.parse(await file.text()));
      if (!imported) return setStatus("That file isn't a brand kit.");
      update(imported);
      setStatus("Brand kit imported");
    } catch {
      setStatus("That file isn't a brand kit.");
    }
  }

  const colors = kit[mode];
  const otherMode: BrandMode = mode === "light" ? "dark" : "light";
  const failing = failingChecks(colors);
  const otherFailing = failingChecks(kit[otherMode]).length;
  const isDefault = sameKit(kit, DEFAULT_KIT);

  function resetAll() {
    const previous = kit;
    setBrandKit({ kit: DEFAULT_KIT, enabled });
    setBeforeReset(previous);
    setStatus("Brand kit reset to the default colors and corners.");
  }

  function undoReset() {
    if (!beforeReset) return;
    setBrandKit({ kit: beforeReset, enabled });
    setBeforeReset(null);
    setStatus("Your brand kit is back.");
  }

  function fixOne(check: Check) {
    const fix = fixFor(colors, check);
    if (!fix) return;
    const next = { ...colors, [check.foreground]: fix };
    setColors(next);
    const ratio = formatRatio(checkContrast(fix, next[check.background], check.graphic === true).ratio);
    setStatus(`${check.label} fixed: ${COLOR_LABEL[check.foreground]} is now ${fix} (${ratio}).`);
  }

  function fixEverything() {
    const count = failing.length;
    setColors(fixAll(colors));
    setStatus(`Fixed ${count} contrast ${count === 1 ? "check" : "checks"} in ${mode} mode.`);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
      className="m-auto w-[min(30rem,calc(100vw-2rem))] max-w-none rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/40"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <h2 id={`${id}-title`} className="font-display text-base font-semibold">
          Brand kit
        </h2>
        <button
          type="button"
          aria-label="Close brand kit"
          onClick={() => dialogRef.current?.close()}
          className="grid size-8 place-items-center rounded-md text-muted hover:bg-canvas hover:text-ink"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <div className="space-y-5 px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <span>
            <span className="block text-sm font-medium">Apply to components</span>
            <span className="block text-xs text-muted">Every component takes these colors and corners, in the studio and the gallery.</span>
          </span>
          <OnOffSwitch enabled={enabled} label="Apply brand kit to components" />
        </div>

        <div className="flex items-center justify-between">
          <Segmented
            label="Edit colors for"
            value={mode}
            onChange={setMode}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
          />
          <button
            type="button"
            onClick={resetAll}
            disabled={isDefault}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-line-strong hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-line disabled:hover:text-ink-soft"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            Reset to defaults
          </button>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
          {COLOR_TOKENS.map(({ token, label, hint }) => (
            <div key={token}>
              <label htmlFor={`${id}-${token}`} className="block text-sm font-medium">
                {label}
              </label>
              <span id={`${id}-${token}-hint`} className="block text-xs text-muted">
                {hint}
              </span>
              <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-line bg-surface p-1.5">
                <input
                  id={`${id}-${token}`}
                  type="color"
                  value={colors[token]}
                  aria-describedby={`${id}-${token}-hint`}
                  onChange={(event) => setColor(token, event.target.value)}
                  className="h-7 w-9 cursor-pointer rounded-md border-0 bg-transparent p-0 [&::-webkit-color-swatch]:rounded-md [&::-webkit-color-swatch-wrapper]:p-0"
                />
                <span className="font-mono text-xs text-ink-soft">{colors[token]}</span>
                {colors[token] !== DEFAULT_KIT[mode][token] && (
                  <button
                    type="button"
                    onClick={() => setColor(token, DEFAULT_KIT[mode][token])}
                    className="ml-auto rounded px-1.5 py-0.5 text-xs font-medium text-accent hover:bg-canvas"
                  >
                    Reset{" "}
                    <span className="sr-only">
                      {label} to {DEFAULT_KIT[mode][token]}
                    </span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div>
          <label htmlFor={`${id}-radius`} className="flex items-baseline justify-between text-sm font-medium">
            Corner radius
            <span className="font-mono text-xs text-ink-soft">{kit.radius}px</span>
          </label>
          <input
            id={`${id}-radius`}
            type="range"
            min={0}
            max={32}
            step={1}
            value={kit.radius}
            aria-valuetext={`${kit.radius} pixels`}
            onChange={(event) => update({ ...kit, radius: Number(event.target.value) })}
            className="mt-2 w-full cursor-pointer accent-accent"
          />
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Fonts</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(["heading", "body"] as const).map((role) => (
              <div key={role}>
                <label htmlFor={`${id}-font-${role}`} className="text-xs text-ink-soft">
                  {role === "heading" ? "Headings" : "Body text"}
                </label>
                <select
                  id={`${id}-font-${role}`}
                  value={kitFonts(kit)[role] ?? ""}
                  onChange={(event) => {
                    const fonts: BrandFonts = { ...kitFonts(kit), [role]: event.target.value || null };
                    update({ ...kit, fonts });
                  }}
                  className="mt-1 w-full rounded-lg border border-line bg-surface px-2 py-1.5 text-sm"
                >
                  <option value="">Your app&apos;s font</option>
                  {FONT_CATEGORIES.map((category) => (
                    <optgroup key={category.id} label={category.label}>
                      {FONTS.filter((font) => font.category === category.id).map((font) => (
                        <option key={font.id} value={font.id}>
                          {font.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted">
            <Link href="/fonts/pairings" className="font-medium text-accent-strong underline underline-offset-2 hover:no-underline">
              Browse font pairings
            </Link>{" "}
            for combinations that work.
          </p>
        </fieldset>

        <div role="group" aria-labelledby={`${id}-contrast`} className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <p id={`${id}-contrast`} className="text-xs font-semibold tracking-wider text-muted uppercase">
              Contrast ({mode})
            </p>
            {failing.length > 1 && (
              <button
                type="button"
                onClick={fixEverything}
                className="rounded-lg bg-accent px-2.5 py-1 text-xs font-semibold text-on-accent hover:bg-accent-strong"
              >
                Fix all {failing.length}
              </button>
            )}
          </div>
          <ul className="space-y-1.5">
            {CHECKS.map((check) => {
              const result = checkContrast(colors[check.foreground], colors[check.background], check.graphic === true);
              const fix = fixFor(colors, check);
              return (
                <li key={check.label} className="flex items-center gap-2 rounded-md border border-line px-2 py-1.5 text-xs">
                  <span
                    aria-hidden="true"
                    className="grid size-6 shrink-0 place-items-center rounded font-semibold"
                    style={{ backgroundColor: colors[check.background], color: colors[check.foreground], boxShadow: "inset 0 0 0 1px rgb(0 0 0 / 0.1)" }}
                  >
                    {check.graphic ? "●" : "A"}
                  </span>
                  <span className="min-w-0 flex-1">{check.label}</span>
                  <span className={`font-mono ${result.aa ? "text-success" : "text-danger"}`}>
                    {formatRatio(result.ratio)} {result.aa ? "✓" : "✗"}
                    <span className="sr-only">{result.aa ? " passes" : ` fails, needs ${target(check)}:1`}</span>
                  </span>
                  {fix && (
                    <button
                      type="button"
                      onClick={() => fixOne(check)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-0.5 font-medium text-ink hover:border-accent hover:text-accent"
                    >
                      <span aria-hidden="true" className="size-3 rounded-sm ring-1 ring-edge" style={{ backgroundColor: fix }} />
                      Fix{" "}
                      <span className="sr-only">{`${check.label}: change ${COLOR_LABEL[check.foreground]} to ${fix}`}</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          {otherFailing > 0 && (
            <p className="text-xs text-muted">
              {otherMode === "dark" ? "Dark" : "Light"} mode has {otherFailing} contrast {otherFailing === 1 ? "issue" : "issues"}.{" "}
              <button type="button" onClick={() => setMode(otherMode)} className="font-medium text-accent underline underline-offset-2 hover:no-underline">
                Check {otherMode} mode
              </button>
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3.5">
        <button type="button" onClick={copyCss} className="rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-on-ink hover:bg-ink-soft">
          Copy CSS variables
        </button>
        <button type="button" onClick={download} className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-ink">
          Download .json
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-ink">
          Import .json
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" tabIndex={-1} aria-hidden="true" className="sr-only" onChange={importFile} />
        <p aria-live="polite" className="text-xs text-muted">
          {status}
        </p>
        {beforeReset && (
          <button type="button" onClick={undoReset} className="text-xs font-semibold text-accent underline underline-offset-2 hover:no-underline">
            Undo reset
          </button>
        )}
      </div>
    </dialog>
  );
}

const editButton =
  "inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-accent";

/** The studio's brand kit card, at the top of the Customize panel. */
export function BrandKitCard() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { kit, enabled } = useBrandKit();
  return (
    <section aria-label="Brand kit" className={`rounded-xl border p-3 transition-colors ${enabled ? "border-accent/40 bg-accent-soft/50" : "border-line bg-canvas"}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <KitSwatches kit={kit} />
          <div className="min-w-0">
            <p className="text-sm font-semibold">Brand kit</p>
            <p className="truncate text-xs text-muted">{enabled ? "On for every component" : "Use your colors everywhere"}</p>
          </div>
        </div>
        <OnOffSwitch enabled={enabled} label="Apply brand kit" />
      </div>
      <button type="button" aria-haspopup="dialog" onClick={() => dialogRef.current?.showModal()} className={`${editButton} mt-2.5 w-full justify-center`}>
        Edit brand kit
      </button>
      <BrandKitDialog dialogRef={dialogRef} />
    </section>
  );
}

/**
 * Brand kit controls for galleries. "bar" is its own sticky strip; "inline"
 * drops the chrome and the hint so it fits in a toolbar beside search.
 */
export function BrandKitBar({ variant = "bar" }: { variant?: "bar" | "inline" }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { kit, enabled } = useBrandKit();
  const mode = usePreviewMode();
  const inline = variant === "inline";
  return (
    <section
      aria-label="Brand kit"
      className={
        inline
          ? "flex flex-wrap items-center gap-x-4 gap-y-2"
          : "sticky top-16 z-20 -mx-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/90 px-4 py-3 shadow-sm backdrop-blur-md"
      }
    >
      <div className="flex items-center gap-3">
        <KitSwatches kit={kit} mode={mode} size={inline ? 16 : 20} />
        {inline ? (
          <p className="text-sm font-semibold">Brand kit</p>
        ) : (
          <div>
            <p className="text-sm font-semibold">Brand kit</p>
            <p className="text-xs text-muted">{enabled ? "Every preview below uses your brand" : "Try your colors on every component"}</p>
          </div>
        )}
        <OnOffSwitch enabled={enabled} label="Apply brand kit to previews" />
      </div>
      <div className="flex items-center gap-2">
        <Segmented
          label="Preview"
          value={mode}
          onChange={setPreviewMode}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
        />
        <button type="button" aria-haspopup="dialog" onClick={() => dialogRef.current?.showModal()} className={editButton}>
          Edit{" "}
          <span className={inline ? "sr-only" : undefined}>brand kit</span>
        </button>
      </div>
      <BrandKitDialog dialogRef={dialogRef} />
    </section>
  );
}
