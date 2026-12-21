"use client";

import { useId, useRef, useState } from "react";

import { sameValue } from "@/lib/config-value";
import type {
  ConfigItem,
  ConfigValue,
  LinkItem,
  ListField,
} from "@/registry/types";

import { IconPicker } from "./icon-picker";

/**
 * Edits a list setting row by row: Add, Remove, Move up and Move down, with
 * one labelled field per part of a row. Like the text fields, it keeps a
 * draft so a half-written row can be invalid for a moment; the preview gets
 * the list whenever the whole list is valid.
 */

export type ListIssue = {
  row: number | null;
  field: string | null;
  message: string;
};

type Row = string | number | ConfigItem;

interface ListControlProps {
  id: string;
  label: string;
  itemLabel: string;
  min: number;
  max: number;
  fields?: ListField[];
  newItem: Row;
  value: Row[];
  descriptionId?: string;
  /** Other settings, for fields that follow them (chart series names). */
  allValues: Record<string, ConfigValue>;
  issues: (value: Row[]) => ListIssue[];
  onCommit: (value: Row[]) => void;
}

const inputClass =
  "w-full rounded-lg border bg-surface px-3 py-2 text-sm text-ink shadow-xs transition-colors focus-visible:outline-2";
const okClass =
  "border-line hover:border-line-strong focus-visible:border-accent focus-visible:outline-accent/20";
const badClass =
  "border-red-500 focus-visible:border-red-500 focus-visible:outline-red-500/20";

const iconButton =
  "grid size-7 place-items-center rounded-md text-ink-soft transition-colors hover:bg-canvas hover:text-ink disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-accent";

function Glyph({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4"
    >
      <path d={d} />
    </svg>
  );
}

const UP = "m18 15-6-6-6 6";
const DOWN = "m6 9 6 6 6-6";
const REMOVE = "M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14";
const PLUS = "M12 5v14M5 12h14";

function useListDraft(committed: Row[]) {
  const [draft, setDraft] = useState(committed);
  const [synced, setSynced] = useState(committed);
  // Presets and resets change the list from outside: adopt it.
  if (!sameValue(committed, synced)) {
    setSynced(committed);
    setDraft(committed);
  }
  return [draft, setDraft] as const;
}

function move<T>(list: T[], from: number, to: number) {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** A short name for a row, for button labels: "Question 2". */
const rowName = (itemLabel: string, index: number) =>
  `${itemLabel} ${index + 1}`;

export function ListControl(props: ListControlProps) {
  const {
    id,
    label,
    itemLabel,
    min,
    max,
    fields,
    newItem,
    value,
    descriptionId,
    allValues,
    issues,
    onCommit,
  } = props;
  const [draft, setDraft] = useListDraft(value);
  const [announcement, setAnnouncement] = useState("");
  const listRef = useRef<HTMLOListElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const problems = issues(draft);
  const listProblem = problems.find((issue) => issue.row === null);
  const numeric = typeof newItem === "number";

  function update(next: Row[]) {
    setDraft(next);
    if (issues(next).length === 0) onCommit(next);
  }

  /** Focus the first field of a row once React has rendered it. */
  function focusRow(index: number) {
    requestAnimationFrame(() => {
      const row = listRef.current?.children[index];
      const target = row?.querySelector<HTMLElement>(
        "input, textarea, select, button[aria-haspopup]",
      );
      (target ?? addRef.current)?.focus();
    });
  }

  function add() {
    const next = [...draft, structuredClone(newItem)];
    update(next);
    setAnnouncement(`${rowName(itemLabel, next.length - 1)} added.`);
    focusRow(next.length - 1);
  }

  function remove(index: number) {
    const next = draft.filter((_, i) => i !== index);
    update(next);
    setAnnouncement(`${rowName(itemLabel, index)} removed.`);
    if (next.length === 0) requestAnimationFrame(() => addRef.current?.focus());
    else focusRow(Math.min(index, next.length - 1));
  }

  function shift(index: number, by: -1 | 1) {
    const to = index + by;
    update(move(draft, index, to));
    setAnnouncement(
      `${rowName(itemLabel, index)} moved to position ${to + 1}.`,
    );
    // Keep focus on the same button of the moved row.
    requestAnimationFrame(() => {
      const row = listRef.current?.children[to];
      const button = row?.querySelector<HTMLButtonElement>(
        `[data-move="${by}"]`,
      );
      (button && !button.disabled
        ? button
        : row?.querySelector<HTMLButtonElement>("[data-move]")
      )?.focus();
    });
  }

  function setField(
    index: number,
    key: string | null,
    fieldValue: Row | ConfigItem[string],
  ) {
    update(
      draft.map((row, i) =>
        i !== index
          ? row
          : key === null
            ? (fieldValue as string | number)
            : {
                ...(row as ConfigItem),
                [key]: fieldValue as ConfigItem[string],
              },
      ),
    );
  }

  return (
    <div className="space-y-2">
      <ol
        ref={listRef}
        aria-labelledby={id}
        aria-describedby={descriptionId}
        className="space-y-2"
      >
        {draft.map((row, index) => {
          const name = rowName(itemLabel, index);
          const rowProblems = problems.filter((issue) => issue.row === index);
          const actions = (
            <div className="flex shrink-0 items-center">
              <button
                type="button"
                data-move={-1}
                aria-label={`Move ${name} up`}
                disabled={index === 0}
                onClick={() => shift(index, -1)}
                className={iconButton}
              >
                <Glyph d={UP} />
              </button>
              <button
                type="button"
                data-move={1}
                aria-label={`Move ${name} down`}
                disabled={index === draft.length - 1}
                onClick={() => shift(index, 1)}
                className={iconButton}
              >
                <Glyph d={DOWN} />
              </button>
              <button
                type="button"
                aria-label={`Remove ${name}`}
                disabled={draft.length <= min}
                onClick={() => remove(index)}
                className={`${iconButton} hover:text-red-700`}
              >
                <Glyph d={REMOVE} />
              </button>
            </div>
          );

          if (!fields) {
            const problem = rowProblems[0];
            const inputId = `${id}-${index}`;
            return (
              <li key={index} className="space-y-1">
                <div className="flex items-center gap-1">
                  <label htmlFor={inputId} className="sr-only">
                    {name}
                  </label>
                  <input
                    id={inputId}
                    type={numeric ? "number" : "text"}
                    inputMode={numeric ? "decimal" : undefined}
                    value={
                      numeric
                        ? Number.isFinite(row)
                          ? Number(row)
                          : ""
                        : String(row)
                    }
                    aria-invalid={problem ? true : undefined}
                    aria-describedby={problem ? `${inputId}-error` : undefined}
                    onChange={(event) =>
                      setField(
                        index,
                        null,
                        numeric
                          ? event.target.value === ""
                            ? NaN
                            : Number(event.target.value)
                          : event.target.value,
                      )
                    }
                    className={`${inputClass} ${problem ? badClass : okClass}`}
                  />
                  {actions}
                </div>
                {problem && (
                  <p id={`${inputId}-error`} className="text-xs text-red-600">
                    {problem.message}
                  </p>
                )}
              </li>
            );
          }

          return (
            <li
              key={index}
              className="rounded-xl border border-line bg-canvas/60 p-3"
            >
              <fieldset className="space-y-3">
                {/* A legend only names its fieldset as the first child, so the visible title is separate. */}
                <legend className="sr-only">{name}</legend>
                <div className="flex items-center justify-between gap-2">
                  <span
                    aria-hidden="true"
                    className="text-xs font-semibold tracking-wide text-ink-soft uppercase"
                  >
                    {name}
                  </span>
                  {actions}
                </div>
                {fields.map((field) => (
                  <RowField
                    key={field.key}
                    id={`${id}-${index}-${field.key}`}
                    rowName={name}
                    field={field}
                    value={(row as ConfigItem)[field.key]}
                    allValues={allValues}
                    problem={
                      rowProblems.find((issue) => issue.field === field.key)
                        ?.message ??
                      (field === fields[0]
                        ? rowProblems.find((issue) => issue.field === null)
                            ?.message
                        : undefined)
                    }
                    onChange={(next) => setField(index, field.key, next)}
                  />
                ))}
              </fieldset>
            </li>
          );
        })}
      </ol>

      <button
        ref={addRef}
        type="button"
        onClick={add}
        disabled={draft.length >= max}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-line-strong px-3 py-2 text-sm font-medium text-accent transition-colors hover:border-accent hover:bg-accent/5 disabled:cursor-not-allowed disabled:text-muted disabled:hover:border-line-strong disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-accent"
      >
        <Glyph d={PLUS} />
        {draft.length >= max
          ? `${label}: ${max} is the most`
          : `Add ${itemLabel.toLowerCase()}`}
      </button>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      {listProblem && (
        <p className="text-xs text-red-600">{listProblem.message}</p>
      )}
    </div>
  );
}

interface RowFieldProps {
  id: string;
  rowName: string;
  field: ListField;
  value: ConfigItem[string] | undefined;
  allValues: Record<string, ConfigValue>;
  problem?: string;
  onChange: (value: ConfigItem[string]) => void;
}

function RowField({
  id,
  rowName,
  field,
  value,
  allValues,
  problem,
  onChange,
}: RowFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy =
    [field.description && hintId, problem && errorId]
      .filter(Boolean)
      .join(" ") || undefined;
  const fieldClass = `${inputClass} ${problem ? badClass : okClass}`;
  // Screen readers hear "Question 2, Answer" while the eye sees "Answer".
  const label = (
    <label htmlFor={id} className="text-xs font-medium text-ink-soft">
      <span className="sr-only">{rowName},</span> {field.label}
    </label>
  );
  const after = (
    <>
      {field.description && (
        <p id={hintId} className="text-xs text-muted">
          {field.description}
        </p>
      )}
      {problem && (
        <p id={errorId} className="text-xs text-red-600">
          {problem}
        </p>
      )}
    </>
  );

  if (field.type === "boolean") {
    return (
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <input
            id={id}
            type="checkbox"
            checked={Boolean(value)}
            aria-describedby={describedBy}
            onChange={(event) => onChange(event.target.checked)}
            className="size-4 cursor-pointer accent-accent"
          />
          {label}
        </div>
        {after}
      </div>
    );
  }

  if (field.type === "links") {
    return (
      <LinksField
        id={id}
        rowName={rowName}
        label={field.label}
        max={field.max}
        value={(value as LinkItem[]) ?? []}
        problem={problem}
        onChange={onChange}
      />
    );
  }

  if (field.type === "strings") {
    return (
      <StringsField
        id={id}
        rowName={rowName}
        field={field}
        value={(value as string[]) ?? []}
        problem={problem}
        onChange={onChange}
      />
    );
  }

  if (field.type === "numbers") {
    const names = (allValues[field.namesFrom] as string[] | undefined) ?? [];
    const numbers = (value as number[]) ?? [];
    return (
      <fieldset className="space-y-1.5">
        <legend className="text-xs font-medium text-ink-soft">
          <span className="sr-only">{rowName},</span> {field.label}
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {names.map((name, index) => (
            <label key={index} className="space-y-1">
              <span className="block truncate text-xs text-muted">
                {name || `Series ${index + 1}`}
              </span>
              <input
                type="number"
                inputMode="decimal"
                value={Number.isFinite(numbers[index]) ? numbers[index] : ""}
                onChange={(event) => {
                  const next = names.map((_, i) =>
                    i === index
                      ? event.target.value === ""
                        ? NaN
                        : Number(event.target.value)
                      : (numbers[i] ?? 0),
                  );
                  onChange(next);
                }}
                className={fieldClass}
              />
            </label>
          ))}
        </div>
        {after}
      </fieldset>
    );
  }

  return (
    <div className="space-y-1">
      {label}
      {field.type === "textarea" ? (
        <textarea
          id={id}
          rows={3}
          value={String(value ?? "")}
          placeholder={field.placeholder}
          aria-invalid={problem ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
          className={`${fieldClass} resize-y`}
        />
      ) : field.type === "icon" ? (
        <IconPicker
          id={id}
          value={String(value ?? "")}
          label={`${rowName} icon`}
          describedBy={describedBy}
          onChange={onChange}
        />
      ) : field.type === "select" ? (
        <select
          id={id}
          value={String(value ?? "")}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
          className={`${fieldClass} cursor-pointer`}
        >
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : field.type === "color" ? (
        <input
          id={id}
          type="color"
          value={String(value ?? "#000000")}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
          className="h-9 w-14 cursor-pointer rounded-md border border-line bg-surface p-1"
        />
      ) : field.type === "number" ? (
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={field.min}
          max={field.max}
          step={field.step}
          value={Number.isFinite(value) ? Number(value) : ""}
          aria-invalid={problem ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) =>
            onChange(
              event.target.value === "" ? NaN : Number(event.target.value),
            )
          }
          className={fieldClass}
        />
      ) : (
        <input
          id={id}
          value={String(value ?? "")}
          placeholder={field.placeholder}
          aria-invalid={problem ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
          className={fieldClass}
        />
      )}
      {after}
    </div>
  );
}

/** A small nested list of strings inside a row (a plan's features). */
function StringsField({
  id,
  rowName,
  field,
  value,
  problem,
  onChange,
}: {
  id: string;
  rowName: string;
  field: Extract<ListField, { type: "strings" }>;
  value: string[];
  problem?: string;
  onChange: (value: string[]) => void;
}) {
  const legendId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const focusLast = () =>
    requestAnimationFrame(() =>
      listRef.current
        ?.querySelector<HTMLInputElement>("li:last-child input")
        ?.focus(),
    );

  return (
    <div role="group" aria-labelledby={legendId} className="space-y-1.5">
      <p id={legendId} className="text-xs font-medium text-ink-soft">
        <span className="sr-only">{rowName},</span> {field.label}
      </p>
      <ul ref={listRef} className="space-y-1.5">
        {value.map((item, index) => {
          const name = `${field.itemLabel} ${index + 1}`;
          return (
            <li key={index} className="flex items-center gap-1">
              <label htmlFor={`${id}-${index}`} className="sr-only">
                {rowName}, {name}
              </label>
              <input
                id={`${id}-${index}`}
                value={item}
                onChange={(event) =>
                  onChange(
                    value.map((entry, i) =>
                      i === index ? event.target.value : entry,
                    ),
                  )
                }
                className={`${inputClass} ${okClass} py-1.5`}
              />
              <button
                type="button"
                aria-label={`Remove ${rowName} ${name.toLowerCase()}`}
                onClick={() => onChange(value.filter((_, i) => i !== index))}
                className={`${iconButton} hover:text-red-700`}
              >
                <Glyph d={REMOVE} />
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        disabled={value.length >= field.max}
        onClick={() => {
          onChange([...value, ""]);
          focusLast();
        }}
        className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-accent hover:bg-accent/5 disabled:cursor-not-allowed disabled:text-muted focus-visible:outline-2 focus-visible:outline-accent"
      >
        <Glyph d={PLUS} />
        Add {field.itemLabel.toLowerCase()}{" "}
        <span className="sr-only">to {rowName}</span>
      </button>
      {problem && <p className="text-xs text-red-600">{problem}</p>}
    </div>
  );
}

/** Label + link pairs inside a row (a footer column's links). */
function LinksField({
  id,
  rowName,
  label,
  max,
  value,
  problem,
  onChange,
}: {
  id: string;
  rowName: string;
  label: string;
  max: number;
  value: LinkItem[];
  problem?: string;
  onChange: (value: LinkItem[]) => void;
}) {
  const legendId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const set = (index: number, key: keyof LinkItem, text: string) =>
    onChange(
      value.map((link, i) => (i === index ? { ...link, [key]: text } : link)),
    );

  return (
    <div role="group" aria-labelledby={legendId} className="space-y-1.5">
      <p id={legendId} className="text-xs font-medium text-ink-soft">
        <span className="sr-only">{rowName},</span> {label}
      </p>
      <ul ref={listRef} className="space-y-1.5">
        {value.map((link, index) => {
          const name = `${rowName}, link ${index + 1}`;
          return (
            <li key={index} className="flex items-center gap-1">
              <label htmlFor={`${id}-${index}-label`} className="sr-only">
                {name} text
              </label>
              <input
                id={`${id}-${index}-label`}
                value={link.label}
                placeholder="Label"
                onChange={(event) => set(index, "label", event.target.value)}
                className={`${inputClass} ${okClass} min-w-0 py-1.5`}
              />
              <label htmlFor={`${id}-${index}-href`} className="sr-only">
                {name} address
              </label>
              <input
                id={`${id}-${index}-href`}
                value={link.href}
                placeholder="/page"
                onChange={(event) => set(index, "href", event.target.value)}
                className={`${inputClass} ${okClass} min-w-0 py-1.5 font-mono text-xs`}
              />
              <button
                type="button"
                aria-label={`Remove ${name}`}
                onClick={() => onChange(value.filter((_, i) => i !== index))}
                className={`${iconButton} shrink-0 hover:text-red-700`}
              >
                <Glyph d={REMOVE} />
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        disabled={value.length >= max}
        onClick={() => {
          onChange([...value, { label: "New link", href: "/" }]);
          requestAnimationFrame(() =>
            listRef.current
              ?.querySelector<HTMLInputElement>("li:last-child input")
              ?.select(),
          );
        }}
        className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-accent hover:bg-accent/5 disabled:cursor-not-allowed disabled:text-muted focus-visible:outline-2 focus-visible:outline-accent"
      >
        <Glyph d={PLUS} />
        Add link <span className="sr-only">to {rowName}</span>
      </button>
      {problem && <p className="text-xs text-red-600">{problem}</p>}
    </div>
  );
}
