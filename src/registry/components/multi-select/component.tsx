"use client";

import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type CSSProperties, type KeyboardEvent } from "react";

import { Icon } from "../../shared/parts/icon";

export type MultiSelectConfig = {
  label: string;
  placeholder: string;
  options: string[];
  chosen: string[];
  limit: number;
  emptyText: string;
  width: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  onAccentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const multiSelectDefaults: MultiSelectConfig = {
  // @pui-defaults-start
  label: "Topics",
  placeholder: "Add a topic",
  options: ["Accessibility", "Animation", "Color", "Forms", "Icons", "Layout", "Performance", "Typography"],
  chosen: ["Color", "Typography"],
  limit: 5,
  emptyText: "Nothing matches.",
  width: 380,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#BE123C",
  onAccentColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  borderRadius: 12,
  // @pui-defaults-end
};

type MultiSelectProps = Partial<MultiSelectConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "onChange"> & {
    /** What's chosen, to control it yourself. */
    value?: string[];
    onChange?: (value: string[]) => void;
    /** Submits each choice with a form, under this name. */
    name?: string;
  };

/** Lowercase, without accents, so "resume" finds "Résumé". */
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

/**
 * Choose several from a list you can search. The list stays open while you
 * pick, each choice becomes a tag with its own remove button, and Backspace
 * in the empty field takes back the last one. Every change is announced.
 */
export function MultiSelect({
  label = multiSelectDefaults.label,
  placeholder = multiSelectDefaults.placeholder,
  options = multiSelectDefaults.options,
  chosen = multiSelectDefaults.chosen,
  limit = multiSelectDefaults.limit,
  emptyText = multiSelectDefaults.emptyText,
  width = multiSelectDefaults.width,
  surfaceColor = multiSelectDefaults.surfaceColor,
  textColor = multiSelectDefaults.textColor,
  mutedColor = multiSelectDefaults.mutedColor,
  accentColor = multiSelectDefaults.accentColor,
  onAccentColor = multiSelectDefaults.onAccentColor,
  borderColor = multiSelectDefaults.borderColor,
  borderRadius = multiSelectDefaults.borderRadius,
  value,
  onChange,
  name,
  className = "",
  style,
  ...props
}: MultiSelectProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [inner, setInner] = useState<string[] | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [news, setNews] = useState("");

  const selected = value ?? inner ?? chosen;
  const needle = plain(query);
  const results = options.filter((option) => plain(option).includes(needle));
  const full = limit > 0 && selected.length >= limit;

  useEffect(() => {
    if (open) listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView?.({ block: "nearest" });
  }, [open, active]);

  function update(next: string[], message: string) {
    setInner(next);
    setNews(message);
    onChange?.(next);
  }

  const remove = (option: string) =>
    update(
      selected.filter((item) => item !== option),
      `${option} removed`,
    );

  function toggle(option: string) {
    if (selected.includes(option)) remove(option);
    else if (full) setNews(`You can choose up to ${limit}.`);
    else {
      update([...selected, option], `${option} added, ${selected.length + 1} chosen`);
      setQuery("");
      if (query) setActive(options.indexOf(option));
    }
  }

  function close() {
    setOpen(false);
    setQuery("");
    setActive(0);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    const last = results.length - 1;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!open) setOpen(true);
      else if (event.key === "ArrowDown") setActive(active >= last ? 0 : active + 1);
      else setActive(active <= 0 ? Math.max(last, 0) : active - 1);
    } else if (event.key === "Enter" && open && results[active]) toggle(results[active]);
    else if (event.key === "Escape" && open) {
      // Close only the list, not a dialog around it.
      event.stopPropagation();
      close();
    } else if (event.key === "Backspace" && !query && selected.length) {
      remove(selected[selected.length - 1]);
      return;
    } else return;
    event.preventDefault();
  }

  return (
    <div
      {...props}
      className={`relative w-full ${className}`}
      style={
        {
          maxWidth: width,
          "--ms-accent": accentColor,
          "--ms-muted": mutedColor,
          "--ms-soft": `color-mix(in srgb, ${accentColor} 12%, transparent)`,
          ...style,
        } as CSSProperties
      }
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close();
      }}
    >
      <label htmlFor={`${id}-input`} className="mb-1.5 flex justify-between gap-3 text-sm font-medium" style={{ color: mutedColor }}>
        {label}
        {limit > 0 && (
          <span aria-hidden="true" className="font-normal tabular-nums">
            {selected.length} of {limit}
          </span>
        )}
      </label>
      <div
        className="flex min-h-11 flex-wrap items-center gap-1.5 border p-1.5 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-[var(--ms-accent)]"
        style={{ backgroundColor: surfaceColor, color: textColor, borderColor, borderRadius }}
        onClick={(event) => event.target === event.currentTarget && inputRef.current?.focus()}
      >
        {selected.length > 0 && (
          <ul aria-label={`Chosen ${label}`} className="contents">
            {selected.map((option) => (
              <li
                key={option}
                className="inline-flex max-w-full items-center text-sm font-medium"
                style={{ backgroundColor: accentColor, color: onAccentColor, borderRadius: Math.max(0, borderRadius - 4) }}
              >
                <span className="truncate py-1 pl-2.5">{option}</span>
                <button
                  type="button"
                  aria-label={`Remove ${option}`}
                  onClick={() => {
                    remove(option);
                    inputRef.current?.focus();
                  }}
                  className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md focus-visible:outline-2 focus-visible:-outline-offset-3"
                >
                  <Icon d="M18 6 6 18M6 6l12 12" className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <input
          ref={inputRef}
          id={`${id}-input`}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && results[active] ? `${id}-option-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={query}
          onClick={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          className="h-8 min-w-28 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-[var(--ms-muted)]"
        />
      </div>

      <ul
        ref={listRef}
        id={`${id}-list`}
        role="listbox"
        aria-label={label}
        aria-multiselectable="true"
        hidden={!open || results.length === 0}
        // Keep focus in the field while a choice is clicked.
        onMouseDown={(event) => event.preventDefault()}
        className="absolute top-full z-50 mt-1.5 max-h-64 w-full overflow-y-auto border p-1 shadow-xl"
        style={{ backgroundColor: surfaceColor, color: textColor, borderColor, borderRadius }}
      >
        {results.map((option, index) => {
          const on = selected.includes(option);
          return (
            <li
              key={option}
              id={`${id}-option-${index}`}
              data-active={index === active}
              role="option"
              aria-selected={on}
              aria-disabled={(full && !on) || undefined}
              onClick={() => toggle(option)}
              onMouseMove={() => setActive(index)}
              className="flex cursor-pointer items-center gap-3 px-2.5 py-2 text-sm aria-disabled:cursor-not-allowed aria-disabled:opacity-50 data-[active=true]:bg-[var(--ms-soft)]"
              style={{ borderRadius: Math.max(0, borderRadius - 4) }}
            >
              <span
                aria-hidden="true"
                className="grid size-4.5 shrink-0 place-items-center rounded-[5px] border"
                style={{ borderColor: on ? accentColor : mutedColor, backgroundColor: on ? accentColor : undefined, color: onAccentColor }}
              >
                {on && <Icon d="M20 6 9 17l-5-5" className="size-3" strokeWidth={3} />}
              </span>
              {option}
            </li>
          );
        })}
      </ul>
      {open && results.length === 0 && (
        <p
          className="absolute top-full z-50 mt-1.5 w-full border px-3.5 py-3 text-sm shadow-xl"
          style={{ backgroundColor: surfaceColor, color: textColor, borderColor, borderRadius }}
        >
          {emptyText}
        </p>
      )}
      <p role="status" className="sr-only">
        {open && needle && results.length === 0 ? emptyText : news}
      </p>
      {name && selected.map((option) => <input key={option} type="hidden" name={name} value={option} />)}
    </div>
  );
}
