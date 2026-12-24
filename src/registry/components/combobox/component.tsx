"use client";

import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type CSSProperties, type KeyboardEvent } from "react";

import { Icon } from "../../shared/parts/icon";

export type ComboboxOption = {
  label: string;
  /** A second line that helps tell options apart. Also searched. */
  hint: string;
};

export type ComboboxConfig = {
  label: string;
  placeholder: string;
  options: ComboboxOption[];
  emptyText: string;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  borderRadius: number;
  width: number;
};

export const comboboxDefaults: ComboboxConfig = {
  // @pui-defaults-start
  label: "Assign to",
  placeholder: "Search people",
  options: [
    { label: "Amara Okafor", hint: "Design" },
    { label: "Diego Fuentes", hint: "Engineering" },
    { label: "Hana Suzuki", hint: "Research" },
    { label: "Lena Vogel", hint: "Marketing" },
    { label: "Noah Lindqvist", hint: "Engineering" },
    { label: "Priya Raman", hint: "Support" },
  ],
  emptyText: "Nobody by that name.",
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#78716C",
  accentColor: "#6D28D9",
  borderColor: "#D6D3D1",
  borderRadius: 10,
  width: 320,
  // @pui-defaults-end
};

type ComboboxProps = Partial<ComboboxConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue"> & {
    /** The chosen option's label, to control it yourself. */
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (value: string | null) => void;
    /** Submits the chosen label with a form. */
    name?: string;
  };

const CHEVRON = "m6 9 6 6 6-6";
const CHECK = "M20 6 9 17l-5-5";
const CLOSE = "M18 6 6 18M6 6l12 12";

/** Lowercase, without accents, so "jose" finds "José". */
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

/**
 * A select you can type in (the WAI-ARIA combobox pattern). Focus stays in
 * the field while arrow keys move through the list; Enter picks, Escape
 * closes, and leaving without picking puts the last choice back.
 */
export function Combobox({
  label = comboboxDefaults.label,
  placeholder = comboboxDefaults.placeholder,
  options = comboboxDefaults.options,
  emptyText = comboboxDefaults.emptyText,
  surfaceColor = comboboxDefaults.surfaceColor,
  textColor = comboboxDefaults.textColor,
  mutedColor = comboboxDefaults.mutedColor,
  accentColor = comboboxDefaults.accentColor,
  borderColor = comboboxDefaults.borderColor,
  borderRadius = comboboxDefaults.borderRadius,
  width = comboboxDefaults.width,
  value,
  defaultValue = null,
  onChange,
  name,
  className = "",
  style,
  ...props
}: ComboboxProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [inner, setInner] = useState<string | null>(defaultValue);
  const selected = value === undefined ? inner : value;
  const [open, setOpen] = useState(false);
  // What's being typed; null when the field just shows the choice.
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(-1);

  const needle = plain(query ?? "");
  const results = needle ? options.filter((option) => plain(`${option.label} ${option.hint}`).includes(needle)) : options;

  useEffect(() => {
    if (open && active >= 0) listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView?.({ block: "nearest" });
  }, [open, active]);

  function show(index = results.findIndex((option) => option.label === selected)) {
    setOpen(true);
    setActive(index);
  }

  function close() {
    setOpen(false);
    setQuery(null);
    setActive(-1);
  }

  function choose(next: string | null) {
    if (value === undefined) setInner(next);
    if (next !== selected) onChange?.(next);
    close();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    const last = results.length - 1;
    if (event.key === "ArrowDown") {
      if (!open) show(Math.max(0, results.findIndex((option) => option.label === selected)));
      else setActive(active >= last ? 0 : active + 1);
    } else if (event.key === "ArrowUp") {
      if (!open) show(last);
      else setActive(active <= 0 ? last : active - 1);
    } else if (event.key === "Enter" && open && results[active]) choose(results[active].label);
    else if (event.key === "Escape" && open) {
      // Close only the list, not a dialog around it.
      event.stopPropagation();
      close();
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
          "--cb-accent": accentColor,
          "--cb-border": borderColor,
          "--cb-soft": `color-mix(in srgb, ${accentColor} 12%, transparent)`,
          "--cb-ring": `color-mix(in srgb, ${accentColor} 25%, transparent)`,
          ...style,
        } as CSSProperties
      }
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close();
      }}
    >
      <label htmlFor={`${id}-input`} className="mb-1.5 block text-sm font-medium" style={{ color: mutedColor }}>
        {label}
      </label>
      <div className="relative">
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
          value={query ?? selected ?? ""}
          onClick={() => !open && show()}
          onChange={(event) => {
            const text = event.target.value;
            setQuery(text);
            setOpen(true);
            setActive(text.trim() ? 0 : -1);
          }}
          onKeyDown={onKeyDown}
          className="h-11 w-full border border-[var(--cb-border)] pr-18 pl-3.5 text-sm outline-none transition-shadow placeholder:text-[var(--cb-muted)] focus:border-[var(--cb-accent)] focus:ring-3 focus:ring-[var(--cb-ring)] motion-reduce:transition-none"
          style={{ backgroundColor: surfaceColor, color: textColor, borderRadius, "--cb-muted": mutedColor } as CSSProperties}
        />
        <div className="absolute inset-y-0 right-1.5 flex items-center" style={{ color: mutedColor }}>
          {selected !== null && (
            <button
              type="button"
              aria-label={`Clear ${label}`}
              onClick={() => {
                choose(null);
                inputRef.current?.focus();
              }}
              className="grid size-8 cursor-pointer place-items-center rounded-md hover:bg-[var(--cb-soft)] focus-visible:outline-2 focus-visible:outline-[var(--cb-accent)]"
            >
              <Icon d={CLOSE} className="size-4" />
            </button>
          )}
          {/* For the mouse only: the field already opens with the arrow keys. */}
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              if (open) close();
              else show();
              inputRef.current?.focus();
            }}
            className="grid size-8 cursor-pointer place-items-center rounded-md"
          >
            <Icon d={CHEVRON} className={`size-4 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>

      <div
        ref={listRef}
        id={`${id}-list`}
        role="listbox"
        aria-label={label}
        hidden={!open || results.length === 0}
        // Keep focus in the field while a choice is clicked.
        onMouseDown={(event) => event.preventDefault()}
        className="absolute top-full z-50 mt-1.5 max-h-64 w-full overflow-y-auto border p-1 shadow-xl"
        style={{ backgroundColor: surfaceColor, color: textColor, borderColor, borderRadius }}
      >
        {results.map((option, index) => (
          <div
            key={`${option.label}-${index}`}
            id={`${id}-option-${index}`}
            data-index={index}
            role="option"
            aria-selected={option.label === selected}
            onClick={() => choose(option.label)}
            onMouseMove={() => setActive(index)}
            className={`flex cursor-pointer items-center gap-3 px-2.5 py-2 text-sm ${index === active ? "bg-[var(--cb-soft)]" : ""}`}
            style={{ borderRadius: Math.max(0, borderRadius - 4) }}
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{option.label}</span>
              {option.hint && <span className="block truncate text-xs opacity-80">{option.hint}</span>}
            </span>
            {option.label === selected && (
              <span style={{ color: accentColor }}>
                <Icon d={CHECK} className="size-4" />
              </span>
            )}
          </div>
        ))}
      </div>
      {open && results.length === 0 && (
        <p
          className="absolute top-full z-50 mt-1.5 w-full border px-3.5 py-3 text-sm shadow-xl"
          style={{ backgroundColor: surfaceColor, color: textColor, borderColor, borderRadius }}
        >
          {emptyText}
        </p>
      )}
      <p role="status" className="sr-only">
        {open && needle ? (results.length ? `${results.length} ${results.length === 1 ? "option" : "options"}` : emptyText) : ""}
      </p>
      {name && <input type="hidden" name={name} value={selected ?? ""} />}
    </div>
  );
}
