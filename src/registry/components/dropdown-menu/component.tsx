"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

import { Icon } from "../../shared/parts/icon";
import { MenuPanel, type MenuEntry } from "../../shared/parts/menu";

/** A placeholder icon for rows that don't show one (headings, separators, checkboxes). */
const DOT = "M12 12h.01";

export type DropdownMenuConfig = {
  triggerLabel: string;
  items: MenuEntry[];
  showIcons: boolean;
  align: "start" | "end";
  side: "bottom" | "top";
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  dangerColor: string;
  borderColor: string;
  borderRadius: number;
};

export const dropdownMenuDefaults: DropdownMenuConfig = {
  // @pui-defaults-start
  triggerLabel: "Options",
  items: [
    { label: "Project", icon: DOT, shortcut: "", kind: "heading", checked: false, submenu: [] },
    { label: "Rename", icon: "M12 20h9M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z", shortcut: "F2", kind: "action", checked: false, submenu: [] },
    { label: "Duplicate", icon: "M8 10a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2zM4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", shortcut: "⌘D", kind: "action", checked: false, submenu: [] },
    { label: "Move to", icon: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z", shortcut: "", kind: "action", checked: false, submenu: ["Design", "Marketing", "Archive"] },
    { label: "", icon: DOT, shortcut: "", kind: "separator", checked: false, submenu: [] },
    { label: "Show in sidebar", icon: DOT, shortcut: "", kind: "checkbox", checked: true, submenu: [] },
    { label: "Notifications", icon: DOT, shortcut: "", kind: "checkbox", checked: false, submenu: [] },
    { label: "", icon: DOT, shortcut: "", kind: "separator", checked: false, submenu: [] },
    { label: "Delete", icon: "M10 11v6M14 11v6M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", shortcut: "⌫", kind: "danger", checked: false, submenu: [] },
  ],
  showIcons: true,
  align: "start",
  side: "bottom",
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  dangerColor: "#B91C1C",
  borderColor: "#E7E5E4",
  borderRadius: 12,
  // @pui-defaults-end
};

type DropdownMenuProps = Partial<DropdownMenuConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "onSelect"> & {
    /** Open on load without taking focus; it stays open until used or Escape. */
    startOpen?: boolean;
    /** Called with the item's label (and the new state for checkboxes). */
    onSelect?: (label: string, checked?: boolean) => void;
  };

const CHEVRON = "M6 9l6 6 6-6";

/**
 * A menu button (WAI-ARIA menu button pattern). Enter, Space or Down opens
 * it on the first item, Up on the last; arrow keys, Home, End and typing
 * move between items; Escape closes it and returns focus to the button.
 * Items can be actions, checkboxes, destructive actions or submenus.
 */
export function DropdownMenu({
  triggerLabel = dropdownMenuDefaults.triggerLabel,
  items = dropdownMenuDefaults.items,
  showIcons = dropdownMenuDefaults.showIcons,
  align = dropdownMenuDefaults.align,
  side = dropdownMenuDefaults.side,
  startOpen = false,
  surfaceColor = dropdownMenuDefaults.surfaceColor,
  textColor = dropdownMenuDefaults.textColor,
  mutedColor = dropdownMenuDefaults.mutedColor,
  accentColor = dropdownMenuDefaults.accentColor,
  dangerColor = dropdownMenuDefaults.dangerColor,
  borderColor = dropdownMenuDefaults.borderColor,
  borderRadius = dropdownMenuDefaults.borderRadius,
  onSelect,
  className = "",
  style,
  ...props
}: DropdownMenuProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  // "none" when shown open on load, so it doesn't pull focus.
  const [open, setOpen] = useState<null | "first" | "last" | "none">(startOpen ? "none" : null);

  // A press outside closes the menu (shown open on load, it stays put).
  useEffect(() => {
    if (!open || open === "none") return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") setOpen("first");
    else if (event.key === "ArrowUp") setOpen("last");
    else return;
    event.preventDefault();
  };

  return (
    <div {...props} ref={rootRef} className={`relative inline-block ${className}`} style={style}>
      <button
        ref={triggerRef}
        id={`${id}-trigger`}
        type="button"
        aria-haspopup="menu"
        aria-expanded={!!open}
        aria-controls={open ? `${id}-menu` : undefined}
        // Shown open on load ("none"), a click steps into the menu.
        onClick={() => setOpen((value) => (value && value !== "none" ? null : "first"))}
        onKeyDown={onTriggerKeyDown}
        className="inline-flex cursor-pointer items-center gap-1.5 border px-3.5 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-[var(--dd-hover)] focus-visible:outline-2 focus-visible:outline-offset-2"
        style={
          {
            backgroundColor: surfaceColor,
            color: textColor,
            borderColor,
            borderRadius: Math.max(6, borderRadius - 4),
            outlineColor: accentColor,
            "--dd-hover": `color-mix(in srgb, ${mutedColor} 10%, ${surfaceColor})`,
          } as CSSProperties
        }
      >
        {triggerLabel}
        <Icon d={CHEVRON} className={`size-4 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          id={`${id}-menu`}
          className={`absolute z-50 ${side === "bottom" ? "top-full mt-2 origin-top" : "bottom-full mb-2 origin-bottom"} ${align === "start" ? "left-0" : "right-0"} transition-[opacity,scale] duration-150 starting:scale-95 starting:opacity-0 motion-reduce:transition-none`}
        >
          <MenuPanel
            entries={items}
            colors={{ surfaceColor, textColor, mutedColor, accentColor, dangerColor, borderColor }}
            radius={borderRadius}
            labelledBy={`${id}-trigger`}
            focusOnOpen={open}
            showIcons={showIcons}
            submenuSide={align === "start" ? "right" : "left"}
            onSelect={(label, checked) => onSelect?.(label, checked)}
            onClose={(reason) => {
              setOpen(null);
              if (reason !== "tab") triggerRef.current?.focus();
            }}
          />
        </div>
      )}
    </div>
  );
}
