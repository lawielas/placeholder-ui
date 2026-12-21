"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type HTMLAttributes, type KeyboardEvent } from "react";

export type CommandPaletteConfig = {
  triggerLabel: string;
  placeholder: string;
  commands: { group: string; label: string }[];
  emptyText: string;
  shortcut: boolean;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  activeColor: string;
  activeTextColor: string;
  borderRadius: number;
};

export const commandPaletteDefaults: CommandPaletteConfig = {
  // @pui-defaults-start
  triggerLabel: "Search…",
  placeholder: "Type a command or search…",
  commands:
    [
    { group: "Suggestions", label: "Open studio" },
    { group: "Suggestions", label: "Browse components" },
    { group: "Suggestions", label: "Read the docs" },
    { group: "Components", label: "Gradient Button" },
    { group: "Components", label: "Glass Card" },
    { group: "Components", label: "Command Palette" },
    { group: "Settings", label: "Toggle dark mode" },
    { group: "Settings", label: "Keyboard shortcuts" },
  ],
  emptyText: "No results found.",
  shortcut: true,
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  activeColor: "#EDE9FE",
  activeTextColor: "#4C1D95",
  borderRadius: 16,
  // @pui-defaults-end
};

type CommandPaletteProps = Partial<CommandPaletteConfig> &
  Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> & {
    /** Called with the chosen command's label (and its group). */
    onSelect?: (label: string, group: string) => void;
  };

type Command = { group: string; label: string };

/** Commands with a label (empty ones are skipped). */
function parseCommands(source: { group: string; label: string }[]): Command[] {
  return source
    .filter((command) => command.label.trim())
    .map((command) => ({ group: command.group.trim() || "Commands", label: command.label.trim() }));
}

const subscribeNever = () => () => {};

/** The focused element to return to, or the fallback if focus is on the page itself. */
function rememberFocus(fallback: HTMLElement | null) {
  const active = document.activeElement;
  return active instanceof HTMLElement && active !== document.body ? active : fallback;
}
const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/**
 * A ⌘K / Ctrl+K command palette. It's a modal dialog (native <dialog>:
 * focus is trapped, Escape closes it and focus returns to the trigger)
 * holding a combobox: focus stays in the search field while Up/Down move
 * the highlighted option (aria-activedescendant) and Enter runs it. Results
 * are grouped, and the number found is announced as you type.
 */
export function CommandPalette({
  triggerLabel = commandPaletteDefaults.triggerLabel,
  placeholder = commandPaletteDefaults.placeholder,
  commands: commandsText = commandPaletteDefaults.commands,
  emptyText = commandPaletteDefaults.emptyText,
  shortcut = commandPaletteDefaults.shortcut,
  backgroundColor = commandPaletteDefaults.backgroundColor,
  textColor = commandPaletteDefaults.textColor,
  mutedColor = commandPaletteDefaults.mutedColor,
  activeColor = commandPaletteDefaults.activeColor,
  activeTextColor = commandPaletteDefaults.activeTextColor,
  borderRadius = commandPaletteDefaults.borderRadius,
  onSelect,
  className = "",
  style,
  ...props
}: CommandPaletteProps) {
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  // Where focus goes back to on close (Safari doesn't focus clicked buttons,
  // so the browser alone can't be relied on to restore it).
  const returnFocus = useRef<HTMLElement | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [chosen, setChosen] = useState("");
  const apple = useSyncExternalStore(subscribeNever, isApple, () => true);

  const needle = query.trim().toLowerCase();
  const results = parseCommands(commandsText).filter(
    (command) => !needle || command.label.toLowerCase().includes(needle) || command.group.toLowerCase().includes(needle),
  );
  const groups = [...new Set(results.map((command) => command.group))];
  const current = Math.min(active, Math.max(0, results.length - 1));

  function open() {
    returnFocus.current = rememberFocus(triggerRef.current);
    setQuery("");
    setActive(0);
    dialogRef.current?.showModal();
    inputRef.current?.focus();
  }

  // ⌘K / Ctrl+K opens it from anywhere on the page.
  useEffect(() => {
    if (!shortcut) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey) && !dialogRef.current?.open) {
        event.preventDefault();
        // Same as open(), using only setters and refs (stable across renders).
        returnFocus.current = rememberFocus(triggerRef.current);
        setQuery("");
        setActive(0);
        dialogRef.current?.showModal();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [shortcut]);

  function run(command: Command | undefined) {
    if (!command) return;
    setChosen(command.label);
    onSelect?.(command.label, command.group);
    dialogRef.current?.close();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const last = results.length - 1;
    if (event.key === "ArrowDown") setActive(current >= last ? 0 : current + 1);
    else if (event.key === "ArrowUp") setActive(current <= 0 ? last : current - 1);
    else if (event.key === "Home" && event.ctrlKey) setActive(0);
    else if (event.key === "End" && event.ctrlKey) setActive(last);
    else if (event.key === "Enter") run(results[current]);
    else return;
    event.preventDefault();
  }

  // Keep the highlighted option in view.
  useEffect(() => {
    document.getElementById(`${id}-option-${current}`)?.scrollIntoView?.({ block: "nearest" });
  }, [current, id]);

  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;

  return (
    <div {...props} className={`inline-flex flex-col items-center gap-3 ${className}`} style={style}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        onClick={open}
        className="inline-flex min-w-64 cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm shadow-sm transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ backgroundColor, color: mutedColor, borderColor: `color-mix(in srgb, ${textColor} 15%, transparent)`, outlineColor: activeTextColor }}
      >
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span className="flex-1 text-left">{triggerLabel}</span>
        {shortcut && (
          <kbd
            className="rounded-md border px-1.5 py-0.5 font-sans text-xs font-medium"
            style={{ borderColor: `color-mix(in srgb, ${textColor} 15%, transparent)` }}
          >
            <span className="sr-only">Shortcut: </span>
            {apple ? "⌘K" : "Ctrl K"}
          </kbd>
        )}
      </button>
      <p aria-live="polite" className="m-0 min-h-5 text-sm" style={{ color: mutedColor }}>
        {chosen && <>Ran: <strong style={{ color: textColor }}>{chosen}</strong></>}
      </p>

      <dialog
        ref={dialogRef}
        aria-label="Command palette"
        onClose={() => {
          const target = returnFocus.current?.isConnected ? returnFocus.current : triggerRef.current;
          target?.focus();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
        className="m-auto mt-[12vh] w-[min(36rem,calc(100vw-2rem))] max-w-none overflow-hidden border p-0 shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-[2px] open:starting:scale-95 open:starting:opacity-0 transition-[scale,opacity] duration-200 motion-reduce:transition-none"
        style={{ backgroundColor, color: textColor, borderRadius, borderColor: `color-mix(in srgb, ${textColor} 12%, transparent)` }}
      >
        <div className="flex items-center gap-3 border-b px-4" style={{ borderColor: `color-mix(in srgb, ${textColor} 10%, transparent)` }}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke={mutedColor} strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-label="Search commands"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={results.length ? optionId(current) : undefined}
            value={query}
            placeholder={placeholder}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            className="h-14 w-full bg-transparent text-base outline-none placeholder:opacity-70"
            style={{ color: textColor }}
          />
          <kbd className="shrink-0 rounded-md border px-1.5 py-0.5 font-sans text-xs" style={{ color: mutedColor, borderColor: `color-mix(in srgb, ${textColor} 15%, transparent)` }}>
            Esc
          </kbd>
        </div>

        <div id={listId} role="listbox" aria-label="Commands" className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 && (
            <p className="m-0 px-3 py-8 text-center text-sm" style={{ color: mutedColor }}>
              {emptyText}
            </p>
          )}
          {groups.map((group, groupIndex) => (
            <div key={group} role="group" aria-labelledby={`${id}-group-${groupIndex}`} className="mb-1">
              <div id={`${id}-group-${groupIndex}`} className="px-3 pt-2 pb-1 text-xs font-semibold" style={{ color: mutedColor }}>
                {group}
              </div>
              {results.map((command, index) =>
                command.group !== group ? null : (
                  <div
                    key={index}
                    id={optionId(index)}
                    role="option"
                    aria-selected={index === current}
                    onPointerMove={() => setActive(index)}
                    onClick={() => run(command)}
                    className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-sm"
                    style={index === current ? { backgroundColor: activeColor, color: activeTextColor } : undefined}
                  >
                    {command.label}
                    {index === current && (
                      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 10 4 15l5 5M20 4v7a4 4 0 0 1-4 4H4" />
                      </svg>
                    )}
                  </div>
                ),
              )}
            </div>
          ))}
        </div>
        <p aria-live="polite" className="sr-only">
          {needle ? `${results.length} ${results.length === 1 ? "result" : "results"}` : ""}
        </p>
      </dialog>
    </div>
  );
}
