"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { FEELINGS, type Feeling } from "@/colors/types";
import { FONT_CATEGORIES, type FontCategory } from "@/config/fonts";

import { faceStack } from "../faces";
import { FONT_ROLES, TYPEFACES, type FontRole } from "../typefaces";

const SAMPLE = "Make something people love";

const labelOf = (list: readonly { id: string; label: string }[], id: string) =>
  list.find((item) => item.id === id)?.label ?? id;

// Only the feelings some typeface has, in the registry's order.
const USED_FEELINGS = FEELINGS.filter((feeling) => TYPEFACES.some((typeface) => typeface.feelings.includes(feeling.id)));

const select =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent";

/**
 * Every typeface, filtered by style, job and feeling, each shown in its own
 * font. Cards off screen skip rendering (content-visibility), so a browser
 * downloads a font only when its card scrolls into view.
 */
export function TypefaceBrowser() {
  const id = useId();
  const [category, setCategory] = useState<FontCategory | "">("");
  const [role, setRole] = useState<FontRole | "">("");
  const [feeling, setFeeling] = useState<Feeling | "">("");
  const [text, setText] = useState("");

  const results = TYPEFACES.filter(
    (typeface) =>
      (!category || typeface.category === category) &&
      (!role || typeface.roles.includes(role)) &&
      (!feeling || typeface.feelings.includes(feeling)),
  );
  const filtered = Boolean(category || role || feeling);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <label htmlFor={`${id}-text`} className="text-xs font-medium text-muted">
            Preview text
          </label>
          <input
            id={`${id}-text`}
            value={text}
            maxLength={60}
            placeholder={SAMPLE}
            onChange={(event) => setText(event.target.value)}
            className={`${select} mt-1`}
          />
        </div>
        <div>
          <label htmlFor={`${id}-category`} className="text-xs font-medium text-muted">
            Style
          </label>
          <select
            id={`${id}-category`}
            value={category}
            onChange={(event) => setCategory(event.target.value as FontCategory | "")}
            className={`${select} mt-1`}
          >
            <option value="">All styles</option>
            {FONT_CATEGORIES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-role`} className="text-xs font-medium text-muted">
            Good for
          </label>
          <select
            id={`${id}-role`}
            value={role}
            onChange={(event) => setRole(event.target.value as FontRole | "")}
            className={`${select} mt-1`}
          >
            <option value="">Any job</option>
            {FONT_ROLES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-feeling`} className="text-xs font-medium text-muted">
            Feeling
          </label>
          <select
            id={`${id}-feeling`}
            value={feeling}
            onChange={(event) => setFeeling(event.target.value as Feeling | "")}
            className={`${select} mt-1`}
          >
            <option value="">Any feeling</option>
            {USED_FEELINGS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted">
          {results.length === TYPEFACES.length ? `${results.length} typefaces` : `${results.length} of ${TYPEFACES.length} typefaces`}
        </p>
        {filtered && (
          <button
            type="button"
            onClick={() => {
              setCategory("");
              setRole("");
              setFeeling("");
            }}
            className="text-sm font-medium text-accent-strong underline underline-offset-2 hover:no-underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-8 text-center text-ink-soft">
          No typeface matches all three. Try clearing one filter.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {results.map((typeface) => (
            <li key={typeface.id} className="[contain-intrinsic-height:auto_15rem] [content-visibility:auto]">
              <Link
                href={`/fonts/${typeface.id}`}
                className="group flex h-full flex-col gap-3 rounded-2xl border border-line bg-surface p-5 transition-shadow hover:shadow-md"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-semibold text-ink group-hover:underline">{typeface.name}</h3>
                  <span className="text-xs text-muted">{labelOf(FONT_CATEGORIES, typeface.category)}</span>
                </div>
                <p
                  style={{ fontFamily: faceStack(typeface) }}
                  className="line-clamp-2 min-h-[4.5rem] text-3xl leading-tight text-ink break-words"
                >
                  {text.trim() || SAMPLE}
                </p>
                <p className="text-sm text-ink-soft">{typeface.summary}</p>
                <ul aria-label="Use it for" className="mt-auto flex flex-wrap gap-1.5">
                  {typeface.roles.map((item) => (
                    <li key={item} className="rounded-full bg-canvas px-2 py-0.5 text-xs text-ink-soft">
                      {labelOf(FONT_ROLES, item)}
                    </li>
                  ))}
                </ul>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
