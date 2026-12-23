import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

import { Icon } from "./icon";

/** One row of a menu, as the studio edits it. */
export type MenuEntry = {
  label: string;
  /** An SVG path on a 24×24 grid (shown for actions when icons are on). */
  icon: string;
  /** Shown on the right, e.g. "⌘D". Wire the real shortcut yourself. */
  shortcut: string;
  kind: "action" | "checkbox" | "danger" | "heading" | "separator";
  /** Starting state of a checkbox item. */
  checked: boolean;
  /** Items of a submenu; when set, the row opens it. */
  submenu: string[];
};

export type MenuColors = {
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  dangerColor: string;
  borderColor: string;
};

const CHECK = "M20 6 9 17l-5-5";
const CHEVRON_RIGHT = "M9 18l6-6-6-6";

/** Menu items inside `menu`, not those of a nested submenu. */
function itemsOf(menu: HTMLElement) {
  return Array.from(menu.querySelectorAll<HTMLElement>('[role^="menuitem"]')).filter(
    (item) => item.closest('[role="menu"]') === menu,
  );
}

/**
 * A menu (WAI-ARIA menu pattern): arrow keys, Home and End move between
 * items, typing jumps to an item by its first letters, Enter or Space picks
 * one, Escape closes, and Right and Left open and close submenus.
 */
export function MenuPanel({
  entries,
  colors,
  radius,
  labelledBy,
  label,
  focusOnOpen = "first",
  onSelect,
  onClose,
  className = "",
  style,
  submenuSide = "right",
  nested = false,
  showIcons = true,
}: {
  entries: MenuEntry[];
  colors: MenuColors;
  radius: number;
  labelledBy?: string;
  label?: string;
  /** Which item gets focus when the menu opens; "none" leaves focus alone. */
  focusOnOpen?: "first" | "last" | "none";
  onSelect: (label: string, checked?: boolean) => void;
  /**
   * Close the menu: "escape" (or back out of a submenu), "select" (an item
   * was picked) or "tab" (focus moved on; don't pull it back).
   */
  onClose: (reason: "escape" | "select" | "tab") => void;
  className?: string;
  style?: CSSProperties;
  submenuSide?: "right" | "left";
  /** A submenu: the key toward its parent closes it. */
  nested?: boolean;
  showIcons?: boolean;
}) {
  const id = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", time: 0 });
  const [checked, setChecked] = useState(() =>
    Object.fromEntries(entries.map((entry, index) => [index, entry.checked])),
  );
  const [openSub, setOpenSub] = useState<{ index: number; focus: "first" | "none" } | null>(null);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu || focusOnOpen === "none") return;
    const items = itemsOf(menu);
    (focusOnOpen === "last" ? items[items.length - 1] : items[0])?.focus();
  }, [focusOnOpen]);

  const move = (from: HTMLElement | null, step: number | "first" | "last") => {
    const items = itemsOf(menuRef.current!);
    if (items.length === 0) return;
    const index = from ? items.indexOf(from) : -1;
    const next =
      step === "first" ? 0 : step === "last" ? items.length - 1 : (index + step + items.length) % items.length;
    items[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = document.activeElement as HTMLElement | null;
    const inThisMenu = current?.closest('[role="menu"]') === menuRef.current;
    if (!inThisMenu) return; // a submenu handles its own keys
    const key = event.key;
    if (key === "ArrowDown") move(current, 1);
    else if (key === "ArrowUp") move(current, -1);
    else if (key === "Home") move(current, "first");
    else if (key === "End") move(current, "last");
    else if (key === "Escape" || (nested && key === (submenuSide === "right" ? "ArrowLeft" : "ArrowRight"))) {
      event.stopPropagation();
      onClose("escape");
    } else if (key === "Tab") {
      onClose("tab");
      return;
    } else if (key === (submenuSide === "right" ? "ArrowRight" : "ArrowLeft") && current?.getAttribute("aria-haspopup")) {
      setOpenSub({ index: Number(current.dataset.index), focus: "first" });
    } else if (key.length === 1 && /\S/.test(key) && !event.metaKey && !event.ctrlKey && !event.altKey) {
      // Type-ahead: jump to the next item starting with what was typed.
      const now = Date.now();
      typed.current.text = (now - typed.current.time > 600 ? "" : typed.current.text) + key.toLowerCase();
      typed.current.time = now;
      const items = itemsOf(menuRef.current!);
      const start = Math.max(0, items.indexOf(current!));
      const ordered = [...items.slice(start + (typed.current.text.length === 1 ? 1 : 0)), ...items.slice(0, start + 1)];
      ordered.find((item) => item.textContent!.trim().toLowerCase().startsWith(typed.current.text))?.focus();
    } else return;
    event.preventDefault();
  };

  const rowClass = `flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-sm outline-none select-none focus:bg-[var(--menu-hover)] hover:bg-[var(--menu-hover)]`;

  return (
    <div
      ref={menuRef}
      id={id}
      role="menu"
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      onKeyDown={onKeyDown}
      className={`min-w-52 border p-1 shadow-xl ${className}`}
      style={
        {
          backgroundColor: colors.surfaceColor,
          borderColor: colors.borderColor,
          color: colors.textColor,
          borderRadius: radius,
          "--menu-hover": `color-mix(in srgb, ${colors.accentColor} 12%, transparent)`,
          ...style,
        } as CSSProperties
      }
    >
      {entries.map((entry, index) => {
        if (entry.kind === "separator") {
          return <div key={index} role="separator" className="-mx-1 my-1 h-px" style={{ backgroundColor: colors.borderColor }} />;
        }
        if (entry.kind === "heading") {
          return (
            <div key={index} role="presentation" className="px-2.5 pt-2 pb-1 text-xs font-semibold" style={{ color: colors.mutedColor }}>
              {entry.label}
            </div>
          );
        }
        const hasSub = entry.submenu.length > 0;
        const isChecked = !!checked[index];
        const subOpen = openSub?.index === index;
        const danger = entry.kind === "danger";
        const content = (
          <>
            <span className="grid size-4 shrink-0 place-items-center" style={{ color: danger ? colors.dangerColor : colors.mutedColor }}>
              {entry.kind === "checkbox" ? isChecked && <Icon d={CHECK} className="size-4" /> : showIcons && entry.icon && <Icon d={entry.icon} className="size-4" />}
            </span>
            <span className="flex-1 truncate">{entry.label}</span>
            {entry.shortcut && !hasSub && (
              <kbd aria-hidden="true" className="font-sans text-xs" style={{ color: colors.mutedColor }}>
                {entry.shortcut}
              </kbd>
            )}
            {hasSub && (
              <span style={{ color: colors.mutedColor }} className={submenuSide === "left" ? "rotate-180" : ""}>
                <Icon d={CHEVRON_RIGHT} className="size-4" />
              </span>
            )}
          </>
        );
        return (
          <div key={index} className="relative" onMouseLeave={() => hasSub && setOpenSub(null)}>
            <div
              role={entry.kind === "checkbox" ? "menuitemcheckbox" : "menuitem"}
              aria-checked={entry.kind === "checkbox" ? isChecked : undefined}
              aria-haspopup={hasSub ? "menu" : undefined}
              aria-expanded={hasSub ? subOpen : undefined}
              tabIndex={-1}
              data-index={index}
              onMouseEnter={(event) => {
                event.currentTarget.focus();
                if (hasSub) setOpenSub({ index, focus: "none" });
              }}
              onClick={() => {
                if (hasSub) setOpenSub({ index, focus: "first" });
                else if (entry.kind === "checkbox") {
                  setChecked((state) => ({ ...state, [index]: !isChecked }));
                  onSelect(entry.label, !isChecked);
                } else {
                  onSelect(entry.label);
                  onClose("select");
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.currentTarget.click();
                }
              }}
              className={rowClass}
              style={{ color: danger ? colors.dangerColor : undefined }}
            >
              {content}
            </div>
            {hasSub && subOpen && (
              <MenuPanel
                entries={entry.submenu.map((item) => ({ label: item, icon: "", shortcut: "", kind: "action", checked: false, submenu: [] }))}
                colors={colors}
                radius={radius}
                label={entry.label}
                focusOnOpen={openSub.focus}
                submenuSide={submenuSide}
                showIcons={false}
                nested
                onSelect={onSelect}
                onClose={(reason) => {
                  setOpenSub(null);
                  if (reason === "escape") itemsOf(menuRef.current!).find((item) => item.dataset.index === String(index))?.focus();
                  else onClose(reason);
                }}
                className={`absolute top-0 z-10 ${submenuSide === "right" ? "left-full -ml-1" : "right-full -mr-1"}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
