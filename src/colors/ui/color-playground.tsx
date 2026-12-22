"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo, useState } from "react";

import { formatRatio } from "@/lib/contrast";
import { kitCss } from "@/studio/brand-kit";

import { COLORS } from "../colors";
import { rolesToKit } from "../kit";
import {
  checkPicks,
  colorParam,
  complete,
  describeHex,
  modeOf,
  namedColor,
  parseColorParam,
  picksAround,
  ROLES,
  roleLabel,
  suggest,
  type Check,
  type Fix,
  type Picks,
  type Role,
} from "../matching";
import { getPalette, PALETTES } from "../palettes";
import { FAMILIES } from "../types";
import { CopyValue } from "./copy-value";
import { PaletteShowcase } from "./palette-showcase";
import { UseKitButton } from "./use-kit-button";

/**
 * The playground: choose a base, support, accent and text color, with
 * matches for each from the registry, see what the choices mean for
 * accessibility (and fix them in one click), see them on real components
 * and make them your brand kit. The picks live in the URL, so a link
 * shares them. ?color=<slug> starts from one color, ?palette=<slug> from a
 * palette.
 */

const START = "trusted-ledger";

type Start = { picks: Picks; seeded?: { role: Role; name: string } };

function fromPalette(slug: string): Picks | null {
  const palette = getPalette(slug);
  if (!palette) return null;
  const hex = (s: string) => COLORS.find((c) => c.slug === s)!.hex;
  return {
    base: hex(palette.base),
    support: hex(palette.support),
    accent: hex(palette.accent),
    text: hex(palette.text),
  };
}

function initial(params: URLSearchParams): Start {
  const given: Partial<Picks> = {};
  for (const { id } of ROLES) {
    const hex = parseColorParam(params.get(id));
    if (hex) given[id] = hex;
  }
  if (Object.keys(given).length > 0) return { picks: complete(given) };

  const seed = parseColorParam(params.get("color"));
  if (seed) {
    const { role, picks } = picksAround(seed);
    return { picks, seeded: { role, name: describeHex(seed) } };
  }
  const palette = fromPalette(params.get("palette") ?? "");
  if (palette) return { picks: palette };
  return { picks: fromPalette(START)! };
}

const field =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent";
const smallButton =
  "rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:border-line-strong hover:bg-canvas";

export function ColorPlayground() {
  const params = useSearchParams();
  const [start] = useState(() => initial(new URLSearchParams(params)));
  const [picks, setPicks] = useState<Picks>(start.picks);
  const [announcement, setAnnouncement] = useState(
    start.seeded
      ? `${start.seeded.name} is your ${start.seeded.role}. We matched the other colors to it.`
      : "",
  );

  // Keep the link in step, so it can be shared or bookmarked.
  useEffect(() => {
    const query = new URLSearchParams(
      ROLES.map(({ id }) => [id, colorParam(picks[id])]),
    );
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}?${query}`,
    );
  }, [picks]);

  const mode = modeOf(picks.base);
  const kit = useMemo(() => rolesToKit(picks, mode), [picks, mode]);
  const checks = useMemo(() => checkPicks(picks), [picks]);

  const set = (role: Role, hex: string, note?: string) => {
    setPicks((current) => ({ ...current, [role]: hex.toUpperCase() }));
    setAnnouncement(note ?? `${roleLabel(role)} is now ${describeHex(hex)}.`);
  };

  const matchAround = (role: Role) => {
    const next = complete({ [role]: picks[role] });
    setPicks(next);
    setAnnouncement(
      `Matched base, support, accent and text to ${describeHex(picks[role])}.`,
    );
  };

  const applyFix = (fix: Fix) =>
    set(
      fix.role,
      fix.hex,
      `${roleLabel(fix.role)} is now ${describeHex(fix.hex)}.`,
    );

  // Apply the first fix of each failing check until none fail (or nothing changes).
  const fixAll = () => {
    let next = picks;
    for (let i = 0; i < 6; i++) {
      const failing = checkPicks(next).find(
        (check) => check.level === "fail" && check.fixes.length > 0,
      );
      if (!failing) break;
      next = { ...next, [failing.fixes[0].role]: failing.fixes[0].hex };
    }
    setPicks(next);
    const left = checkPicks(next).filter((c) => c.level === "fail").length;
    setAnnouncement(
      left === 0
        ? "Fixed. Every required check passes."
        : `Fixed what we could; ${left} still need a different color.`,
    );
  };

  const failing = checks.filter((c) => c.level === "fail").length;
  const warnings = checks.filter((c) => c.level === "warn").length;

  return (
    <div className="space-y-14">
      <p role="status" className="min-h-6 text-sm font-medium text-ink">
        {announcement}
      </p>

      <section aria-labelledby="pick-title" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 id="pick-title" className="font-display text-2xl font-semibold">
              Choose your colors
            </h2>
            <p className="text-ink-soft">
              Pick any color for each role, or try a match. Matches come from
              hand-picked companions, the palettes that pair them and the
              contrast each role needs.
            </p>
          </div>
          <StartFrom
            onPick={(next, name) => {
              setPicks(next);
              setAnnouncement(`Started from ${name}.`);
            }}
          />
        </div>

        <ProportionPreview picks={picks} />

        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {ROLES.map((role) => (
            <li key={role.id}>
              <RolePicker
                role={role.id}
                picks={picks}
                highlighted={start.seeded?.role === role.id}
                onPick={(hex) => set(role.id, hex)}
                onMatch={() => matchAround(role.id)}
              />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="checks-title" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="checks-title"
              className="font-display text-2xl font-semibold"
            >
              Accessibility
            </h2>
            <p className="text-ink-soft">
              {failing === 0
                ? "Every required check passes WCAG AA."
                : `${failing} required check${failing > 1 ? "s" : ""} fail${failing > 1 ? "" : "s"} WCAG AA.`}{" "}
              {warnings > 0 &&
                `${warnings} tip${warnings > 1 ? "s" : ""} could make it easier to use.`}
            </p>
          </div>
          {failing > 0 && (
            <button
              type="button"
              onClick={fixAll}
              className="rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-ink-soft"
            >
              Fix everything that fails
            </button>
          )}
        </div>
        <ul className="grid gap-3 lg:grid-cols-2">
          {checks.map((check) => (
            <li key={check.id}>
              <CheckCard check={check} onFix={applyFix} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="preview-title" className="space-y-4">
        <h2 id="preview-title" className="font-display text-2xl font-semibold">
          See it on real components
        </h2>
        <PaletteShowcase
          key={mode}
          kit={kit}
          support={picks.support}
          defaultMode={mode}
        />
      </section>

      <section aria-labelledby="brand-title" className="space-y-4">
        <div className="space-y-1">
          <h2 id="brand-title" className="font-display text-2xl font-semibold">
            Make it your brand
          </h2>
          <p className="text-ink-soft">
            Your colors become a brand kit for every component, in light and
            dark. Anything still short of AA is nudged past it, the least it can
            be, so the kit always passes.
          </p>
        </div>
        <UseKitButton kit={kit} name="Your palette" />
        <CopyValue block label="Brand kit CSS" value={kitCss(kit)} />
      </section>
    </div>
  );
}

/* ---------- Pieces ---------- */

function StartFrom({
  onPick,
}: {
  onPick: (picks: Picks, name: string) => void;
}) {
  const id = useId();
  return (
    <div className="w-full max-w-xs space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        Start from a palette
      </label>
      <PaletteSelect
        id={id}
        onPick={(slug) => {
          const next = fromPalette(slug);
          if (next) onPick(next, getPalette(slug)!.name);
        }}
      />
    </div>
  );
}

function PaletteSelect({
  id,
  onPick,
}: {
  id: string;
  onPick: (slug: string) => void;
}) {
  const [value, setValue] = useState("");
  return (
    <select
      id={id}
      value={value}
      onChange={(event) => {
        setValue(event.target.value);
        if (event.target.value) onPick(event.target.value);
      }}
      className={field}
    >
      <option value="">Choose a palette…</option>
      {PALETTES.map((palette) => (
        <option key={palette.slug} value={palette.slug}>
          {palette.name}
        </option>
      ))}
    </select>
  );
}

function ProportionPreview({ picks }: { picks: Picks }) {
  return (
    <div className="space-y-2">
      <div
        aria-hidden="true"
        className="flex h-12 overflow-hidden rounded-xl ring-1 ring-black/10"
      >
        {ROLES.filter((role) => role.share).map((role) => (
          <span
            key={role.id}
            className="h-full transition-colors motion-reduce:transition-none"
            style={{ width: `${role.share}%`, backgroundColor: picks[role.id] }}
          />
        ))}
      </div>
      <p className="text-sm text-muted">
        The 60-30-10 idea: base carries the page, support the sections and
        accent is saved for what you want people to do.
      </p>
    </div>
  );
}

function RolePicker({
  role,
  picks,
  highlighted,
  onPick,
  onMatch,
}: {
  role: Role;
  picks: Picks;
  highlighted: boolean;
  onPick: (hex: string) => void;
  onMatch: () => void;
}) {
  const id = useId();
  const info = ROLES.find((r) => r.id === role)!;
  const hex = picks[role];
  const named = namedColor(hex);
  const matches = useMemo(() => suggest(role, picks, 5), [role, picks]);

  return (
    <div
      className={`flex h-full flex-col gap-4 rounded-2xl border bg-surface p-4 ${
        highlighted ? "border-accent ring-2 ring-accent/30" : "border-line"
      }`}
    >
      <div>
        <h3 id={`${id}-title`} className="font-display text-lg font-semibold">
          {info.label}
          {info.share ? (
            <span className="text-sm font-normal text-muted">
              {" "}
              · about {info.share}%
            </span>
          ) : null}
        </h3>
        <p className="text-sm text-muted">{info.hint}</p>
      </div>

      <div className="overflow-hidden rounded-xl ring-1 ring-black/10">
        <span
          aria-hidden="true"
          className="block h-20 transition-colors motion-reduce:transition-none"
          style={{ backgroundColor: hex }}
        />
        <p className="flex items-baseline justify-between gap-2 px-3 py-2 text-sm">
          <span className="font-medium text-ink">{describeHex(hex)}</span>
          <code className="font-mono text-xs text-muted">{hex}</code>
        </p>
      </div>

      <div className="space-y-1">
        <label htmlFor={`${id}-named`} className="text-sm font-medium text-ink">
          {info.label} color
        </label>
        <select
          id={`${id}-named`}
          value={named?.slug ?? "custom"}
          onChange={(event) => {
            const color = COLORS.find((c) => c.slug === event.target.value);
            if (color) onPick(color.hex);
          }}
          className={field}
        >
          {!named && <option value="custom">Custom ({hex})</option>}
          {FAMILIES.map((family) => (
            <optgroup key={family.id} label={family.label}>
              {COLORS.filter((c) => c.family === family.id).map((color) => (
                <option key={color.slug} value={color.slug}>
                  {color.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      <HexField label={`${info.label} hex`} hex={hex} onPick={onPick} />

      <div className="space-y-2">
        <p id={`${id}-matches`} className="text-sm font-medium text-ink">
          Matches for {info.label.toLowerCase()}
        </p>
        <ul aria-labelledby={`${id}-matches`} className="space-y-1.5">
          {matches.map(({ color, reasons }) => (
            <li key={color.slug}>
              <button
                type="button"
                onClick={() => onPick(color.hex)}
                className="flex w-full items-center gap-2.5 rounded-lg border border-line px-2.5 py-1.5 text-left transition-colors hover:border-line-strong hover:bg-canvas"
              >
                <span
                  aria-hidden="true"
                  className="size-6 shrink-0 rounded-md ring-1 ring-black/15"
                  style={{ backgroundColor: color.hex }}
                />
                <span className="min-w-0">
                  {/* "Use Snow as base", read with the visible name so voice control matches it. */}
                  <span className="block text-sm font-medium text-ink">
                    <span className="sr-only">Use </span>
                    {color.name}
                    <span className="sr-only">
                      {" "}
                      as {info.label.toLowerCase()}.
                    </span>
                  </span>
                  {reasons[0] && (
                    <span
                      title={reasons.join(". ")}
                      className="block truncate text-xs text-muted"
                    >
                      {reasons[0]}
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        onClick={onMatch}
        className={`${smallButton} mt-auto`}
      >
        Match the others to this {info.label.toLowerCase()}
      </button>
    </div>
  );
}

/** A hex text field and the browser's color picker, kept in step. */
function HexField({
  label,
  hex,
  onPick,
}: {
  label: string;
  hex: string;
  onPick: (hex: string) => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState(hex);
  const [editing, setEditing] = useState(false);
  const shown = editing ? draft : hex;
  const valid = /^#?[0-9a-f]{6}$/i.test(shown.trim());

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          value={shown}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={!valid}
          aria-describedby={valid ? undefined : `${id}-error`}
          onFocus={() => {
            setDraft(hex);
            setEditing(true);
          }}
          onBlur={() => setEditing(false)}
          onChange={(event) => {
            const value = event.target.value;
            setDraft(value);
            const clean = value.trim().replace(/^#?/, "#");
            if (/^#[0-9a-f]{6}$/i.test(clean)) onPick(clean);
          }}
          className={`${field} font-mono`}
        />
        <input
          type="color"
          aria-label={`${label}, color picker`}
          value={hex.toLowerCase()}
          onChange={(event) => onPick(event.target.value)}
          className="h-[38px] w-12 shrink-0 cursor-pointer rounded-lg border border-line bg-surface p-1"
        />
      </div>
      {!valid && (
        <p id={`${id}-error`} className="text-xs text-red-700">
          Use six hex digits, like #1D4ED8.
        </p>
      )}
    </div>
  );
}

const LEVEL = {
  pass: { label: "Passes", className: "bg-emerald-50 text-emerald-800" },
  warn: { label: "Tip", className: "bg-amber-50 text-amber-900" },
  fail: { label: "Fails", className: "bg-red-50 text-red-700" },
} as const;

function CheckCard({
  check,
  onFix,
}: {
  check: Check;
  onFix: (fix: Fix) => void;
}) {
  const level = LEVEL[check.level];
  return (
    <div
      className={`flex h-full gap-4 rounded-xl border bg-surface p-4 ${
        check.level === "fail" ? "border-red-300" : "border-line"
      }`}
    >
      {/* Drawn, not text: failing pairs are shown on purpose. The ratio is written beside them. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 56 56"
        className="size-14 shrink-0 rounded-lg ring-1 ring-black/10"
      >
        <rect width="56" height="56" rx="8" fill={check.background} />
        {check.id === "support-base" ? (
          <rect
            x="12"
            y="12"
            width="32"
            height="32"
            rx="6"
            fill={check.foreground}
          />
        ) : (
          <text
            x="28"
            y="36"
            textAnchor="middle"
            fontSize="20"
            fontWeight="600"
            fill={check.foreground}
          >
            Aa
          </text>
        )}
      </svg>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="font-medium text-ink">{check.title}</h3>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${level.className}`}
          >
            {level.label}
          </span>
          {check.needed > 0 && (
            <span className="text-sm text-muted">
              {formatRatio(check.ratio)}, needs {check.needed}:1
            </span>
          )}
        </div>
        <p className="text-sm text-ink-soft">{check.meaning}</p>
        {check.fixes.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {check.fixes.map((fix) => (
              <button
                key={`${fix.role}-${fix.hex}`}
                type="button"
                onClick={() => onFix(fix)}
                className={`${smallButton} inline-flex items-center gap-2`}
              >
                <span
                  aria-hidden="true"
                  className="size-3.5 rounded-sm ring-1 ring-black/15"
                  style={{ backgroundColor: fix.hex }}
                />
                {fix.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
