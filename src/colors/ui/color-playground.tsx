"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo, useState, type CSSProperties } from "react";

import { getFont } from "@/config/fonts";
import { faceStack } from "@/fonts/faces";
import { matchPairings } from "@/fonts/matching";
import { PlaygroundFonts } from "@/fonts/ui/playground-fonts";
import { formatRatio } from "@/lib/contrast";
import { kitCss, type BrandFonts } from "@/studio/brand-kit";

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
 * and make them your brand kit, with fonts matched to the colors' feeling.
 * The picks live in the URL, so a link shares them. ?color=<slug> starts from one color, ?palette=<slug> from a
 * palette.
 */

const START = "trusted-ledger";

type Start = { picks: Picks; fonts: BrandFonts; seeded?: { role: Role; name: string } };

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

function initialPicks(params: URLSearchParams): Omit<Start, "fonts"> {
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

/** Fonts from the link (only ids on the list), or the best match for the colors. */
function initial(params: URLSearchParams): Start {
  const start = initialPicks(params);
  const heading = getFont(params.get("heading"))?.id ?? null;
  const body = getFont(params.get("body"))?.id ?? null;
  if (heading || body) return { ...start, fonts: { heading, body } };
  const [best] = matchPairings(start.picks, 1);
  return { ...start, fonts: { heading: best.pairing.heading, body: best.pairing.body } };
}

const field =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent";

export function ColorPlayground() {
  const params = useSearchParams();
  const [start] = useState(() => initial(new URLSearchParams(params)));
  const [picks, setPicks] = useState<Picks>(start.picks);
  const [fonts, setFonts] = useState<BrandFonts>(start.fonts);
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
    if (fonts.heading) query.set("heading", fonts.heading);
    if (fonts.body) query.set("body", fonts.body);
    // null, not history.state: Next.js skips calls that carry its own state,
    // and later writes the address it remembers back over this one.
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?${query}`,
    );
  }, [picks, fonts]);

  const mode = modeOf(picks.base);
  const kit = useMemo(() => ({ ...rolesToKit(picks, mode), fonts }), [picks, mode, fonts]);
  const headingFont = getFont(fonts.heading);
  const bodyFont = getFont(fonts.body);
  // The live examples in the chosen fonts: body on the wrapper, headings by the data-heading-font rule.
  const fontStyle = {
    ...(bodyFont && { fontFamily: faceStack(bodyFont) }),
    ...(headingFont && { "--pui-heading-font": faceStack(headingFont) }),
  } as CSSProperties;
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
    <div className="space-y-14 [&>[role=status]+*]:mt-0!">
      {/* Every change is visible on the page; this tells screen readers about it. */}
      <p role="status" className="sr-only">
        {announcement}
      </p>

      {/* Colors on the left and their checks beside them on wide screens, so results show while you pick. */}
      <div className="grid grid-cols-1 gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] xl:items-start">
        <section aria-labelledby="pick-title" className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="pick-title" className="font-display text-lg font-semibold">
              Choose your colors
            </h2>
            <StartFrom
              onPick={(next, name) => {
                setPicks(next);
                // A palette brings the fonts that match it best (its own pairing, if it has one).
                const [best] = matchPairings(next, 1);
                setFonts({ heading: best.pairing.heading, body: best.pairing.body });
                setAnnouncement(`Started from ${name}, with ${best.pairing.name} fonts.`);
              }}
            />
          </div>

          <ProportionPreview picks={picks} />

          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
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

        <section
          aria-labelledby="checks-title"
          className="min-w-0 space-y-3 xl:sticky xl:top-24 xl:rounded-2xl xl:border xl:border-line xl:bg-surface xl:p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="checks-title"
                className="font-display text-lg font-semibold"
              >
                Accessibility
              </h2>
              <p className="text-sm text-ink-soft">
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
                className="rounded-lg bg-ink px-3 py-1.5 text-sm font-medium text-on-ink transition-colors hover:bg-ink-soft"
              >
                Fix everything that fails
              </button>
            )}
          </div>
          {/* On wide screens the panel stays in view; a long list scrolls inside it (and takes keyboard focus to do so). */}
          <div
            tabIndex={0}
            role="region"
            aria-label="Checks"
            className="-m-1 p-1 xl:max-h-[calc(100vh-23rem)] xl:overflow-y-auto"
          >
            <ul className="grid grid-cols-1 gap-2 lg:grid-cols-2 xl:grid-cols-1">
              {checks.map((check) => (
                <li key={check.id}>
                  <CheckCard check={check} onFix={applyFix} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <PlaygroundFonts
        picks={picks}
        fonts={fonts}
        onChange={(next, note) => {
          setFonts(next);
          setAnnouncement(note);
        }}
      />

      <section aria-labelledby="preview-title" className="space-y-4">
        <h2 id="preview-title" className="font-display text-2xl font-semibold">
          See it on real components
        </h2>
        <div style={fontStyle} data-heading-font={headingFont?.id}>
          <PaletteShowcase
            key={mode}
            kit={kit}
            support={picks.support}
            defaultMode={mode}
          />
        </div>
      </section>

      <section aria-labelledby="brand-title" className="space-y-4">
        <div className="space-y-1">
          <h2 id="brand-title" className="font-display text-2xl font-semibold">
            Make it your brand
          </h2>
          <p className="text-ink-soft">
            Your colors and fonts become a brand kit for every component, in
            light and dark. Anything still short of AA is nudged past it, the
            least it can be, so the kit always passes.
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
    <div className="flex items-center gap-2">
      <label
        htmlFor={id}
        className="text-sm font-medium whitespace-nowrap text-ink"
      >
        Start from
      </label>
      <div className="w-52">
        <PaletteSelect
          id={id}
          onPick={(slug) => {
            const next = fromPalette(slug);
            if (next) onPick(next, getPalette(slug)!.name);
          }}
        />
      </div>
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
    <div
      aria-hidden="true"
      title="The 60-30-10 idea: base carries the page, support the sections and accent is saved for what you want people to do."
      className="flex h-6 overflow-hidden rounded-lg ring-1 ring-edge"
    >
      {ROLES.filter((role) => role.share).map((role) => (
        <span
          key={role.id}
          className="h-full transition-colors motion-reduce:transition-none"
          style={{ width: `${role.share}%`, backgroundColor: picks[role.id] }}
        />
      ))}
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
  const matches = suggest(role, picks, 6);
  const lower = info.label.toLowerCase();

  return (
    <div
      className={`flex h-full flex-col gap-3 rounded-2xl border bg-surface p-3.5 ${
        highlighted ? "border-accent ring-2 ring-accent/30" : "border-line"
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="size-11 shrink-0 rounded-lg ring-1 ring-edge transition-colors motion-reduce:transition-none"
          style={{ backgroundColor: hex }}
        />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-ink">
            {info.label}
            {info.share ? (
              <span className="font-normal text-muted"> · {info.share}%</span>
            ) : null}
          </h3>
          <p className="truncate text-xs text-muted">{info.hint}</p>
          <p className="truncate text-sm">
            <span className="font-medium text-ink">{describeHex(hex)}</span>{" "}
            <code className="font-mono text-xs text-muted">{hex}</code>
          </p>
        </div>
        <button
          type="button"
          onClick={onMatch}
          className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-accent-strong transition-colors hover:bg-accent-soft"
        >
          Match others
          <span className="sr-only"> to this {lower}</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <label htmlFor={`${id}-named`} className="sr-only">
          {info.label} color
        </label>
        <select
          id={`${id}-named`}
          value={named?.slug ?? "custom"}
          onChange={(event) => {
            const color = COLORS.find((c) => c.slug === event.target.value);
            if (color) onPick(color.hex);
          }}
          className={`${field} min-w-24 flex-1 py-1.5`}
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
        <HexField label={`${info.label} hex`} hex={hex} onPick={onPick} />
      </div>

      <div className="flex items-center gap-2.5">
        <p id={`${id}-matches`} className="text-xs font-medium text-muted">
          Matches<span className="sr-only"> for {lower}</span>
        </p>
        <ul
          aria-labelledby={`${id}-matches`}
          className="flex flex-wrap gap-1.5"
        >
          {matches.map(({ color, reasons }) => (
            <li key={color.slug}>
              <button
                type="button"
                onClick={() => onPick(color.hex)}
                title={[color.name, ...reasons.slice(0, 1)].join(": ")}
                className="block size-7 rounded-md ring-1 ring-edge transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                style={{ backgroundColor: color.hex }}
              >
                {/* "Use Snow as base", and why it was suggested. */}
                <span className="sr-only">
                  Use {color.name} as {lower}.
                  {reasons[0] ? ` ${reasons[0]}.` : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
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
    <div className="shrink-0">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="flex gap-1.5">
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
          className={`${field} w-24 py-1.5 font-mono`}
        />
        <input
          type="color"
          aria-label={`${label}, color picker`}
          value={hex.toLowerCase()}
          onChange={(event) => onPick(event.target.value)}
          className="h-[34px] w-10 shrink-0 cursor-pointer rounded-lg border border-line bg-surface p-1"
        />
      </div>
      {!valid && (
        <p id={`${id}-error`} className="mt-1 text-xs text-danger">
          Use six hex digits, like #1D4ED8.
        </p>
      )}
    </div>
  );
}

const LEVEL = {
  pass: { label: "Passes", className: "bg-success-soft text-success" },
  warn: { label: "Tip", className: "bg-warn-soft text-warn" },
  fail: { label: "Fails", className: "bg-danger-soft text-danger" },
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
      className={`flex gap-3 rounded-xl border bg-surface p-2.5 ${
        check.level === "fail" ? "border-danger-line" : "border-line"
      }`}
    >
      {/* Drawn, not text: failing pairs are shown on purpose. The ratio is written beside them. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 56 56"
        className="size-9 shrink-0 rounded-md ring-1 ring-edge"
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
            y="37"
            textAnchor="middle"
            fontSize="22"
            fontWeight="600"
            fill={check.foreground}
          >
            Aa
          </text>
        )}
      </svg>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <h3 className="text-sm font-medium text-ink">{check.title}</h3>
          <span
            className={`rounded-full px-1.5 py-px text-xs font-semibold ${level.className}`}
          >
            {level.label}
          </span>
          {check.needed > 0 && (
            <span className="ml-auto text-xs text-muted tabular-nums">
              {formatRatio(check.ratio)}, needs {check.needed}:1
            </span>
          )}
        </div>
        {/* The reason is one click away, so every check fits on the screen. */}
        {check.level !== "pass" && (
          <details className="group text-xs text-ink-soft">
            <summary className="cursor-pointer font-medium text-accent-strong">
              Why?<span className="sr-only"> {check.title}</span>
            </summary>
            <p className="mt-1">{check.meaning}</p>
          </details>
        )}
        {check.fixes.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {check.fixes.map((fix) => (
              <button
                key={`${fix.role}-${fix.hex}`}
                type="button"
                onClick={() => onFix(fix)}
                className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2 py-1 text-xs font-medium text-ink transition-colors hover:border-line-strong hover:bg-canvas"
              >
                <span
                  aria-hidden="true"
                  className="size-3 rounded-sm ring-1 ring-edge"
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
