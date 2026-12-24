"use client";

import Link from "next/link";
import { useId } from "react";

import type { Picks } from "@/colors/matching";
import { FONT_CATEGORIES } from "@/config/fonts";
import type { BrandFonts } from "@/studio/brand-kit";

import { faceStack } from "../faces";
import { matchPairings, matchTypefaces } from "../matching";
import { pairingFonts } from "../pairings";
import { getTypeface, TYPEFACES } from "../typefaces";

type FontRole = "heading" | "body";

const ROLE_LABEL: Record<FontRole, string> = { heading: "Headings", body: "Body text" };

/**
 * The playground's fonts: pairings and typefaces that match the feeling of
 * the chosen colors, and a menu per job. Body text only offers fonts that
 * read well in paragraphs; headings only those drawn for headings.
 */
export function PlaygroundFonts({
  picks,
  fonts,
  onChange,
}: {
  picks: Picks;
  fonts: BrandFonts;
  onChange: (fonts: BrandFonts, note: string) => void;
}) {
  const pairings = matchPairings(picks);

  return (
    <section aria-labelledby="fonts-title" className="space-y-4">
      <div className="space-y-1">
        <h2 id="fonts-title" className="font-display text-2xl font-semibold">
          Fonts that match your colors
        </h2>
        <p className="text-ink-soft">
          Matched to the feeling of your colors. Change a color and the matches follow.{" "}
          <Link href="/fonts" className="font-medium text-accent-strong underline underline-offset-2 hover:no-underline">
            About each font
          </Link>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-ink">Matching pairings</h3>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {pairings.map(({ pairing, reason }) => {
              const { heading, body } = pairingFonts(pairing);
              const active = fonts.heading === heading.id && fonts.body === body.id;
              return (
                <li key={pairing.slug}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onChange(
                        { heading: heading.id, body: body.id },
                        `Fonts are now ${pairing.name}: ${heading.name} for headings, ${body.name} for body text.`,
                      )
                    }
                    className="h-full w-full space-y-1 rounded-xl border border-line bg-surface p-3 text-left transition-colors hover:border-line-strong aria-pressed:border-accent aria-pressed:bg-accent-soft"
                  >
                    <span
                      style={{ fontFamily: faceStack(heading), fontWeight: pairing.headingWeight }}
                      className="block truncate text-xl text-ink"
                    >
                      {pairing.name}
                    </span>
                    <span style={{ fontFamily: faceStack(body) }} className="block text-sm text-ink-soft">
                      {heading.id === body.id ? heading.name : `${heading.name} + ${body.name}`}
                    </span>
                    <span className="block text-xs text-muted">{reason}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {(["heading", "body"] as const).map((role) => (
            <FontPicker
              key={role}
              role={role}
              picks={picks}
              value={fonts[role]}
              onPick={(id, note) => onChange({ ...fonts, [role]: id }, note)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function FontPicker({
  role,
  picks,
  value,
  onPick,
}: {
  role: FontRole;
  picks: Picks;
  value: string | null;
  onPick: (id: string | null, note: string) => void;
}) {
  const id = useId();
  const label = ROLE_LABEL[role];
  const lower = label.toLowerCase();
  const current = value ? getTypeface(value) : undefined;
  const options = TYPEFACES.filter((typeface) => typeface.roles.includes(role));
  const matches = matchTypefaces(picks, role, 6);

  return (
    <div className="space-y-2 rounded-xl border border-line bg-surface p-3">
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <select
        id={id}
        value={value ?? ""}
        onChange={(event) => {
          const next = event.target.value || null;
          onPick(next, `${label}: ${next ? getTypeface(next)!.name : "your app's font"}.`);
        }}
        className="w-full rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-ink"
      >
        <option value="">Your app&apos;s font</option>
        {FONT_CATEGORIES.map((category) => {
          const inCategory = options.filter((typeface) => typeface.category === category.id);
          return inCategory.length > 0 ? (
            <optgroup key={category.id} label={category.label}>
              {inCategory.map((typeface) => (
                <option key={typeface.id} value={typeface.id}>
                  {typeface.name}
                </option>
              ))}
            </optgroup>
          ) : null;
        })}
      </select>
      <p
        style={current ? { fontFamily: faceStack(current) } : undefined}
        className={`truncate text-ink ${role === "heading" ? "text-2xl font-semibold" : "text-base"}`}
      >
        {role === "heading" ? "Your brand, in type" : "Readable at every size."}
      </p>
      <div className="space-y-1">
        <p id={`${id}-matches`} className="text-xs font-medium text-muted">
          Matches<span className="sr-only"> for {lower}</span>
        </p>
        <ul aria-labelledby={`${id}-matches`} className="flex flex-wrap gap-1.5">
          {matches.map(({ typeface, reason }) => (
            <li key={typeface.id}>
              <button
                type="button"
                title={reason}
                aria-pressed={value === typeface.id}
                onClick={() => onPick(typeface.id, `${label}: ${typeface.name}. ${reason}`)}
                style={{ fontFamily: faceStack(typeface) }}
                className="rounded-lg border border-line px-2 py-1 text-sm text-ink transition-colors hover:border-line-strong aria-pressed:border-accent aria-pressed:bg-accent-soft"
              >
                {typeface.name}
                <span className="sr-only">
                  {" "}
                  for {lower}. {reason}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
