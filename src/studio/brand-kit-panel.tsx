"use client";

import { useId, useRef, useState, type ChangeEvent, type RefObject } from "react";

import { checkContrast, formatRatio } from "@/lib/contrast";

import { COLOR_TOKENS, DEFAULT_KIT, kitCss, parseKit, type BrandKit, type BrandMode, type ColorToken } from "./brand-kit";
import { setBrandKit, setPreviewMode, useBrandKit, usePreviewMode } from "./brand-kit-store";
import { Segmented } from "./toolbar/segmented";

// The pairs that must stay readable, per mode.
const CHECKS: { label: string; foreground: ColorToken; background: ColorToken; graphic?: boolean }[] = [
  { label: "On primary", foreground: "onPrimary", background: "primary" },
  { label: "Text", foreground: "text", background: "surface" },
  { label: "Muted text", foreground: "muted", background: "surface" },
  { label: "Primary on surface", foreground: "primary", background: "surface", graphic: true },
];

/** A row of the kit's colors, as a quick visual of what's set. */
export function KitSwatches({ kit, mode = "light", size = 18 }: { kit: BrandKit; mode?: BrandMode; size?: number }) {
  return (
    <span aria-hidden="true" className="inline-flex -space-x-1.5">
      {(["primary", "surface", "text", "muted", "border"] as const).map((token) => (
        <span
          key={token}
          className="rounded-full border-2 border-white shadow-sm ring-1 ring-black/10"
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

  const update = (next: BrandKit) => setBrandKit({ kit: next, enabled });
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
          <button type="button" onClick={() => update(DEFAULT_KIT)} className="rounded-md px-2 py-1 text-xs font-medium text-muted hover:bg-canvas hover:text-ink">
            Reset to default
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

        <div role="group" aria-label={`Contrast, ${mode}`} className="space-y-1.5">
          <p className="text-xs font-semibold tracking-wider text-muted uppercase">Contrast ({mode})</p>
          <ul className="grid grid-cols-2 gap-1.5">
            {CHECKS.map((check) => {
              const result = checkContrast(colors[check.foreground], colors[check.background], check.graphic === true);
              return (
                <li key={check.label} className="flex items-center justify-between rounded-md border border-line px-2 py-1 text-xs">
                  <span>{check.label}</span>
                  <span className={`font-mono ${result.aa ? "text-emerald-700" : "text-red-700"}`}>
                    {formatRatio(result.ratio)} {result.aa ? "✓" : "✗"}
                    <span className="sr-only">{result.aa ? " passes" : " fails"} AA</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3.5">
        <button type="button" onClick={copyCss} className="rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white hover:bg-ink-soft">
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

/** The components gallery's sticky brand kit bar. */
export function BrandKitBar() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { kit, enabled } = useBrandKit();
  const mode = usePreviewMode();
  return (
    <section
      aria-label="Brand kit"
      className="sticky top-16 z-20 -mx-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/90 px-4 py-3 shadow-sm backdrop-blur-md"
    >
      <div className="flex items-center gap-3">
        <KitSwatches kit={kit} mode={mode} size={20} />
        <div>
          <p className="text-sm font-semibold">Brand kit</p>
          <p className="text-xs text-muted">{enabled ? "Every preview below uses your brand" : "Try your colors on every component"}</p>
        </div>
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
          Edit brand kit
        </button>
      </div>
      <BrandKitDialog dialogRef={dialogRef} />
    </section>
  );
}
