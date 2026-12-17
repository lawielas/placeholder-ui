"use client";

import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";

export type SearchExpandConfig = {
  label: string;
  placeholder: string;
  expandOn: "hover" | "click";
  expandedWidth: number;
  size: number;
  backgroundColor: string;
  textColor: string;
  borderColor: string;
  accentColor: string;
  borderRadius: number;
  fontSize: number;
};

export const searchExpandDefaults: SearchExpandConfig = {
  // @pui-defaults-start
  label: "Search",
  placeholder: "Search components…",
  expandOn: "hover",
  expandedWidth: 300,
  size: 44,
  backgroundColor: "#FFFFFF",
  textColor: "#0C0A09",
  borderColor: "#D6D3D1",
  accentColor: "#6D28D9",
  borderRadius: 999,
  fontSize: 15,
  // @pui-defaults-end
};

type SearchExpandProps = Partial<SearchExpandConfig> &
  Omit<ComponentPropsWithoutRef<"form">, "onSubmit"> & {
    /** Called with the query when the search is submitted (Enter). */
    onSearch?: (query: string) => void;
  };

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" width="1.15em" height="1.15em" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

/**
 * A search icon button that widens into a search field on hover or click
 * (Enter or Space from the keyboard). It's a real search form (role="search") with a labelled field.
 * While collapsed, the field is inert, so it can't be tabbed to or read
 * out. Escape clears the text, then closes and returns focus to the button.
 */
export function SearchExpand({
  label = searchExpandDefaults.label,
  placeholder = searchExpandDefaults.placeholder,
  expandOn = searchExpandDefaults.expandOn,
  expandedWidth = searchExpandDefaults.expandedWidth,
  size = searchExpandDefaults.size,
  backgroundColor = searchExpandDefaults.backgroundColor,
  textColor = searchExpandDefaults.textColor,
  borderColor = searchExpandDefaults.borderColor,
  accentColor = searchExpandDefaults.accentColor,
  borderRadius = searchExpandDefaults.borderRadius,
  fontSize = searchExpandDefaults.fontSize,
  onSearch,
  className = "",
  style,
  ...props
}: SearchExpandProps) {
  const inputId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const focusTarget = useRef<"input" | "button" | null>(null);
  const hovering = useRef(false);

  // Move focus after the open/closed state has rendered.
  useEffect(() => {
    if (focusTarget.current === "input" && open) inputRef.current?.focus();
    if (focusTarget.current === "button" && !open) buttonRef.current?.focus();
    focusTarget.current = null;
  }, [open]);

  function expand(focus: boolean) {
    if (focus) focusTarget.current = "input";
    if (open && focus) inputRef.current?.focus();
    setOpen(true);
  }

  function collapseIfIdle() {
    const focused = typeof document !== "undefined" && document.activeElement === inputRef.current;
    if (!query && !focused && !hovering.current) setOpen(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    if (value) onSearch?.(value);
  }

  return (
    <form
      {...props}
      role="search"
      onSubmit={submit}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        hovering.current = true;
        if (expandOn === "hover") expand(false);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        hovering.current = false;
        collapseIfIdle();
      }}
      className={`relative inline-flex items-center overflow-hidden border shadow-sm transition-[width,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:outline-2 focus-within:outline-offset-2 motion-reduce:transition-none ${className}`}
      style={{
        width: open ? expandedWidth : size,
        height: size,
        backgroundColor,
        color: textColor,
        borderColor,
        borderRadius,
        fontSize,
        outlineColor: accentColor,
        ...style,
      }}
    >
      {open ? (
        <span aria-hidden="true" className="grid shrink-0 place-items-center" style={{ width: size - 2, height: size - 2 }}>
          <SearchIcon />
        </span>
      ) : (
        <button
          ref={buttonRef}
          type="button"
          aria-label={label}
          aria-expanded={false}
          aria-controls={inputId}
          onClick={() => expand(true)}
          className="grid shrink-0 cursor-pointer place-items-center rounded-[inherit] focus-visible:outline-none"
          style={{ width: size - 2, height: size - 2 }}
        >
          <SearchIcon />
        </button>
      )}

      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <input
        ref={inputRef}
        id={inputId}
        type="search"
        inert={!open}
        value={query}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
        onChange={(event) => setQuery(event.target.value)}
        onBlur={() => setTimeout(collapseIfIdle, 0)}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          if (query) setQuery("");
          else {
            focusTarget.current = "button";
            setOpen(false);
          }
        }}
        className={`h-full min-w-0 flex-1 bg-transparent pr-2 outline-none placeholder:text-(--placeholder) transition-opacity duration-300 [&::-webkit-search-cancel-button]:appearance-none ${
          open ? "opacity-100" : "opacity-0"
        }`}
        style={{ ["--placeholder" as string]: `color-mix(in srgb, ${textColor} 62%, ${backgroundColor})` }}
      />
      {open && query && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setQuery("");
            inputRef.current?.focus();
          }}
          className="mr-2 grid size-7 shrink-0 cursor-pointer place-items-center rounded-full transition-colors hover:bg-black/5 focus-visible:outline-2"
          style={{ outlineColor: accentColor }}
        >
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      )}
    </form>
  );
}
