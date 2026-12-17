"use client";

import { useEffect, useState, type HTMLAttributes } from "react";

export type KbdConfig = {
  keys: string;
  separator: "plus" | "space";
  variant: "cap" | "flat";
  size: "sm" | "md" | "lg";
  pressOnKeydown: boolean;
  backgroundColor: string;
  textColor: string;
  borderColor: string;
};

export const kbdDefaults: KbdConfig = {
  // @pui-defaults-start
  keys: "⌘ K",
  separator: "space",
  variant: "cap",
  size: "md",
  pressOnKeydown: true,
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  borderColor: "#D6D3D1",
  // @pui-defaults-end
};

type KbdProps = Partial<KbdConfig> & HTMLAttributes<HTMLElement>;

type Key = { label: string; spoken: string; matches: (event: KeyboardEvent) => boolean };

const named = (spoken: string, test: (event: KeyboardEvent) => boolean) => ({ spoken, matches: test });
const byKey = (spoken: string, key: string) => named(spoken, (event) => event.key === key);

// Symbols and names people write in shortcuts, with what screen readers should say.
const SPECIAL: Record<string, { spoken: string; matches: (event: KeyboardEvent) => boolean }> = {
  "⌘": named("Command", (event) => event.metaKey), cmd: named("Command", (event) => event.metaKey), command: named("Command", (event) => event.metaKey),
  "⌃": named("Control", (event) => event.ctrlKey), ctrl: named("Control", (event) => event.ctrlKey), control: named("Control", (event) => event.ctrlKey),
  "⌥": named("Option", (event) => event.altKey), alt: named("Alt", (event) => event.altKey), option: named("Option", (event) => event.altKey),
  "⇧": named("Shift", (event) => event.shiftKey), shift: named("Shift", (event) => event.shiftKey),
  "↵": byKey("Enter", "Enter"), "⏎": byKey("Enter", "Enter"), enter: byKey("Enter", "Enter"), return: byKey("Return", "Enter"),
  "⌫": byKey("Backspace", "Backspace"), backspace: byKey("Backspace", "Backspace"),
  "⇥": byKey("Tab", "Tab"), tab: byKey("Tab", "Tab"),
  esc: byKey("Escape", "Escape"), escape: byKey("Escape", "Escape"), space: byKey("Space", " "),
  "↑": byKey("Up arrow", "ArrowUp"), "↓": byKey("Down arrow", "ArrowDown"), "←": byKey("Left arrow", "ArrowLeft"), "→": byKey("Right arrow", "ArrowRight"),
};

function parseKeys(source: string): Key[] {
  return source
    .split(/\s*\+\s*|\s+/)
    .filter(Boolean)
    .map((token) => {
      const special = SPECIAL[token.toLowerCase()] ?? SPECIAL[token];
      if (special) return { label: token.length === 1 ? token : token[0].toUpperCase() + token.slice(1), ...special };
      const label = token.length === 1 ? token.toUpperCase() : token;
      return { label, spoken: label, matches: (event: KeyboardEvent) => event.key.toLowerCase() === token.toLowerCase() };
    });
}

const SIZES = { sm: "min-w-5 px-1 text-[11px]", md: "min-w-6 px-1.5 text-xs", lg: "min-w-8 px-2 text-sm" };

/**
 * Keyboard keys for shortcuts, like ⌘ K. Each key is a <kbd> inside a
 * <kbd>, as HTML recommends for key combinations. Symbols get spoken names
 * ("Command K"), and the keys press down when you actually press them.
 */
export function Kbd({
  keys = kbdDefaults.keys,
  separator = kbdDefaults.separator,
  variant = kbdDefaults.variant,
  size = kbdDefaults.size,
  pressOnKeydown = kbdDefaults.pressOnKeydown,
  backgroundColor = kbdDefaults.backgroundColor,
  textColor = kbdDefaults.textColor,
  borderColor = kbdDefaults.borderColor,
  className = "",
  style,
  ...props
}: KbdProps) {
  const parsed = parseKeys(keys);
  const [pressed, setPressed] = useState<boolean[]>([]);

  useEffect(() => {
    if (!pressOnKeydown) return;
    const list = parseKeys(keys);
    const update = (event: KeyboardEvent) => setPressed(list.map((key) => key.matches(event)));
    const release = (event: KeyboardEvent) =>
      // Modifiers report their own state; other keys are up once released.
      setPressed(list.map((key) => key.matches(event) && event.type !== "keyup"));
    const reset = () => setPressed([]);
    window.addEventListener("keydown", update);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("keydown", update);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", reset);
    };
  }, [keys, pressOnKeydown]);

  const cap = variant === "cap";

  return (
    <kbd {...props} className={`inline-flex items-center gap-1 font-sans ${className}`} style={{ color: textColor, ...style }}>
      <span className="sr-only">{parsed.map((key) => key.spoken).join(" ")}</span>
      {parsed.map((key, index) => (
        <span key={index} aria-hidden="true" className="inline-flex items-center gap-1">
          {index > 0 && separator === "plus" && <span className="opacity-60">+</span>}
          <kbd
            data-pressed={pressed[index] || undefined}
            className={`inline-flex h-[1.9em] items-center justify-center rounded-md border font-sans font-semibold transition-[translate,border-bottom-width,box-shadow] duration-75 motion-reduce:transition-none ${SIZES[size]} ${
              cap ? (pressed[index] ? "translate-y-px border-b" : "border-b-[3px]") : ""
            }`}
            style={{ backgroundColor, borderColor, color: textColor, boxShadow: pressed[index] ? `inset 0 1px 2px rgb(0 0 0 / 0.12)` : undefined }}
          >
            {key.label}
          </kbd>
        </span>
      ))}
    </kbd>
  );
}
