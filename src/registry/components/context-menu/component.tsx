"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { MenuPanel, type MenuEntry } from "../../shared/parts/menu";

/** A placeholder icon for rows that don't show one (headings, separators, checkboxes). */
const DOT = "M12 12h.01";

export type ContextMenuConfig = {
  areaText: string;
  hintText: string;
  items: MenuEntry[];
  showIcons: boolean;
  areaHeight: number;
  areaColor: string;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  dangerColor: string;
  borderColor: string;
  borderRadius: number;
};

export const contextMenuDefaults: ContextMenuConfig = {
  // @pui-defaults-start
  areaText: "Right-click here",
  hintText: "Or long-press on touch. From the keyboard: Shift+F10.",
  items: [
    { label: "Back", icon: "m12 19-7-7 7-7M19 12H5", shortcut: "⌘[", kind: "action", checked: false, submenu: [] },
    { label: "Reload", icon: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5", shortcut: "⌘R", kind: "action", checked: false, submenu: [] },
    { label: "Share", icon: "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13", shortcut: "", kind: "action", checked: false, submenu: ["Copy link", "Email", "Messages"] },
    { label: "", icon: DOT, shortcut: "", kind: "separator", checked: false, submenu: [] },
    { label: "View", icon: DOT, shortcut: "", kind: "heading", checked: false, submenu: [] },
    { label: "Show rulers", icon: DOT, shortcut: "", kind: "checkbox", checked: true, submenu: [] },
    { label: "Snap to grid", icon: DOT, shortcut: "", kind: "checkbox", checked: false, submenu: [] },
    { label: "", icon: DOT, shortcut: "", kind: "separator", checked: false, submenu: [] },
    { label: "Delete", icon: "M10 11v6M14 11v6M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", shortcut: "⌫", kind: "danger", checked: false, submenu: [] },
  ],
  showIcons: true,
  areaHeight: 260,
  areaColor: "#F5F5F4",
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#C2410C",
  dangerColor: "#B91C1C",
  borderColor: "#D6D3D1",
  borderRadius: 12,
  // @pui-defaults-end
};

type ContextMenuProps = Partial<ContextMenuConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "onSelect" | "children"> & {
    /** Open on load without taking focus; it stays open until used or Escape. */
    startOpen?: boolean;
    /** Your own content for the area (an image, a canvas, a file row). */
    children?: ReactNode;
    /** Called with the item's label (and the new state for checkboxes). */
    onSelect?: (label: string, checked?: boolean) => void;
  };

/**
 * A context menu over an area: right-click, long-press on touch, or
 * Shift+F10 / the Menu key when the area has focus. The menu opens where you
 * pointed, stays inside the area, and works like any menu: arrow keys,
 * typing to jump, Escape to close (focus returns to the area).
 */
export function ContextMenu({
  areaText = contextMenuDefaults.areaText,
  hintText = contextMenuDefaults.hintText,
  items = contextMenuDefaults.items,
  showIcons = contextMenuDefaults.showIcons,
  startOpen = false,
  areaHeight = contextMenuDefaults.areaHeight,
  areaColor = contextMenuDefaults.areaColor,
  surfaceColor = contextMenuDefaults.surfaceColor,
  textColor = contextMenuDefaults.textColor,
  mutedColor = contextMenuDefaults.mutedColor,
  accentColor = contextMenuDefaults.accentColor,
  dangerColor = contextMenuDefaults.dangerColor,
  borderColor = contextMenuDefaults.borderColor,
  borderRadius = contextMenuDefaults.borderRadius,
  onSelect,
  className = "",
  style,
  children,
  ...props
}: ContextMenuProps) {
  const id = useId();
  const areaRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const press = useRef<{ timer: ReturnType<typeof setTimeout>; x: number; y: number } | null>(null);
  // Shown open on load (for styling): near the middle, without taking focus.
  const [menu, setMenu] = useState<{ x: number; y: number; focus: "first" | "none"; flip: boolean } | null>(
    startOpen ? { x: -1, y: -1, focus: "none", flip: true } : null,
  );

  // Keep the menu inside the area (it may open near an edge), before paint.
  useLayoutEffect(() => {
    const area = areaRef.current;
    const box = menuRef.current;
    if (!menu || !area || !box) return;
    // -1 means "no pointer": center it, a little to the right.
    const wantX = menu.x < 0 ? area.clientWidth * 0.55 - box.offsetWidth / 2 : menu.x;
    const wantY = menu.y < 0 ? (area.clientHeight - box.offsetHeight) / 2 : menu.y;
    const x = Math.max(4, Math.min(wantX, area.clientWidth - box.offsetWidth - 4));
    const y = Math.max(4, Math.min(wantY, area.clientHeight - box.offsetHeight - 4));
    box.style.left = `${x}px`;
    box.style.top = `${y}px`;
  }, [menu]);

  // A press outside closes it (shown open on load, it stays put).
  useEffect(() => {
    if (!menu || menu.focus === "none") return;
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenu(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [menu]);

  const openAt = (clientX: number, clientY: number, focus: "first" | "none" = "first") => {
    const rect = areaRef.current!.getBoundingClientRect();
    const x = clientX - rect.left;
    // Opened on the right half: submenus open to the left.
    setMenu({ x, y: clientY - rect.top, focus, flip: x > rect.width / 2 });
  };

  const onContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    if (menuRef.current?.contains(event.target as Node)) return;
    event.preventDefault();
    openAt(event.clientX, event.clientY);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== areaRef.current) return;
    if (event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey)) {
      event.preventDefault();
      const rect = areaRef.current.getBoundingClientRect();
      openAt(rect.left + rect.width / 2, rect.top + rect.height / 3);
    }
  };

  // Long-press for touch (and pens); a small drift still counts.
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" || menuRef.current?.contains(event.target as Node)) return;
    const { clientX, clientY } = event;
    press.current = { x: clientX, y: clientY, timer: setTimeout(() => openAt(clientX, clientY), 500) };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (press.current && Math.hypot(event.clientX - press.current.x, event.clientY - press.current.y) > 10) cancelPress();
  };
  const cancelPress = () => {
    if (press.current) clearTimeout(press.current.timer);
    press.current = null;
  };

  return (
    <div {...props} className={`relative w-full max-w-xl ${className}`} style={style}>
      <div
        ref={areaRef}
        role="group"
        tabIndex={0}
        aria-label={areaText}
        aria-describedby={hintText && !children ? `${id}-hint` : undefined}
        onContextMenu={onContextMenu}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={cancelPress}
        onPointerCancel={cancelPress}
        className="relative grid w-full place-items-center border-2 border-dashed p-6 text-center select-none [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ height: areaHeight, backgroundColor: areaColor, borderColor, borderRadius, color: textColor, outlineColor: accentColor }}
      >
        {children ?? (
          <div>
            <p className="text-base font-semibold">{areaText}</p>
            {hintText && (
              <p id={`${id}-hint`} className="mt-1 text-sm" style={{ color: mutedColor }}>
                {hintText}
              </p>
            )}
          </div>
        )}
      </div>

      {menu && (
          <div
            ref={menuRef}
            className="absolute z-50 origin-top-left text-left transition-[opacity,scale] duration-100 starting:scale-95 starting:opacity-0 motion-reduce:transition-none"
            style={{ left: menu.x, top: menu.y }}
          >
            <MenuPanel
              entries={items}
              colors={{ surfaceColor, textColor, mutedColor, accentColor, dangerColor, borderColor }}
              radius={borderRadius}
              label="Actions"
              focusOnOpen={menu.focus}
              showIcons={showIcons}
              submenuSide={menu.flip ? "left" : "right"}
              onSelect={(label, checked) => onSelect?.(label, checked)}
              onClose={(reason) => {
                setMenu(null);
                if (reason !== "tab") areaRef.current?.focus();
              }}
            />
          </div>
        )}
    </div>
  );
}
