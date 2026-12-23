"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactNode,
} from "react";

import { BrandMark } from "../../shared/parts/brand-mark";
import { Icon } from "../../shared/parts/icon";
import { safeHref } from "../../shared/parts/safe-href";

export type SidebarItem = {
  icon: string;
  label: string;
  href: string;
  badge: string;
  /** Items next to each other with the same section share a heading. */
  section: string;
};

export type SidebarConfig = {
  brand: string;
  /** Your logo as an image URL or data URL; empty shows the sample mark. */
  logo: string;
  items: SidebarItem[];
  current: string;
  indicator: "pill" | "bar";
  collapsible: boolean;
  startCollapsed: boolean;
  foldSections: boolean;
  showUser: boolean;
  userName: string;
  userEmail: string;
  backgroundColor: string;
  pageColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  width: number;
  height: number;
  borderRadius: number;
};

export const sidebarDefaults: SidebarConfig = {
  // @pui-defaults-start
  brand: "Acme",
  logo: "",
  items: [
    { icon: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", label: "Home", href: "#", badge: "", section: "" },
    { icon: "M22 12L16 12L14 15L10 15L8 12L2 12M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11", label: "Inbox", href: "#", badge: "12", section: "" },
    { icon: "M8 2v3M16 2v3M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2ZM3 9h18", label: "Calendar", href: "#", badge: "", section: "" },
    { icon: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z", label: "Projects", href: "#", badge: "", section: "Workspace" },
    { icon: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2zM14 2v5a1 1 0 0 0 1 1h5M10 9H8M16 13H8M16 17H8", label: "Documents", href: "#", badge: "", section: "Workspace" },
    { icon: "M3 3v16a2 2 0 0 0 2 2h16M18 17V9M13 17V5M8 17v-3", label: "Reports", href: "#", badge: "New", section: "Workspace" },
    { icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3.128a4 4 0 0 1 0 7.744M22 21v-2a4 4 0 0 0-3-3.87M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", label: "Team", href: "#", badge: "", section: "Workspace" },
    { icon: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z", label: "Settings", href: "#", badge: "", section: "Account" },
  ],
  current: "Inbox",
  indicator: "pill",
  collapsible: true,
  startCollapsed: false,
  foldSections: true,
  showUser: true,
  userName: "Ada Lovelace",
  userEmail: "ada@acme.dev",
  backgroundColor: "#FFFFFF",
  pageColor: "#FAFAF9",
  textColor: "#0C0A09",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  borderColor: "#E7E5E4",
  width: 256,
  height: 560,
  borderRadius: 16,
  // @pui-defaults-end
};

type SidebarProps = Partial<SidebarConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "children"> & {
    /** Your page. Without it, a sample page titled after the current item shows. */
    children?: ReactNode;
    /** Called when someone picks an item (after the link's own navigation). */
    onNavigate?: (item: SidebarItem) => void;
  };

const CHEVRON = "M6 9l6 6 6-6";
const COLLAPSE = "M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 3v18M16 15l-3-3 3-3";
const EXPAND = "M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 3v18M14 9l3 3-3 3";
const MENU = "M4 7h16M4 12h16M4 17h16";
const CLOSE = "M18 6 6 18M6 6l12 12";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

/**
 * An app sidebar with sections, badges and a sliding highlight on the
 * current page. It folds down to an icon rail (names show as tooltips), and
 * when its container is narrow it becomes a top bar with a menu button.
 */
export function Sidebar({
  brand = sidebarDefaults.brand,
  logo = sidebarDefaults.logo,
  items = sidebarDefaults.items,
  current = sidebarDefaults.current,
  indicator = sidebarDefaults.indicator,
  collapsible = sidebarDefaults.collapsible,
  startCollapsed = sidebarDefaults.startCollapsed,
  foldSections = sidebarDefaults.foldSections,
  showUser = sidebarDefaults.showUser,
  userName = sidebarDefaults.userName,
  userEmail = sidebarDefaults.userEmail,
  backgroundColor = sidebarDefaults.backgroundColor,
  pageColor = sidebarDefaults.pageColor,
  textColor = sidebarDefaults.textColor,
  mutedColor = sidebarDefaults.mutedColor,
  accentColor = sidebarDefaults.accentColor,
  borderColor = sidebarDefaults.borderColor,
  width = sidebarDefaults.width,
  height = sidebarDefaults.height,
  borderRadius = sidebarDefaults.borderRadius,
  onNavigate,
  className = "",
  children,
  style,
  ...props
}: SidebarProps) {
  const id = useId();
  const [active, setActive] = useState(current);
  const [collapsed, setCollapsed] = useState(startCollapsed);
  const [menuOpen, setMenuOpen] = useState(false);
  const [folded, setFolded] = useState<string[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Items next to each other with the same section form one group.
  const groups: { section: string; items: SidebarItem[] }[] = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && last.section === item.section) last.items.push(item);
    else groups.push({ section: item.section, items: [item] });
  }

  // The highlight slides to the current item. It's moved directly (no
  // re-render) and follows layout changes such as folding a section.
  useEffect(() => {
    const list = listRef.current;
    const highlight = highlightRef.current;
    if (!list || !highlight) return;
    const place = () => {
      const link = list.querySelector<HTMLElement>('[aria-current="page"]');
      const visible = !!link && link.offsetParent !== null;
      highlight.style.opacity = visible ? "1" : "0";
      if (!visible) return;
      const first = !highlight.dataset.placed;
      if (first) highlight.style.transition = "none";
      highlight.style.transform = `translateY(${link.offsetTop}px)`;
      highlight.style.height = `${link.offsetHeight}px`;
      if (first) {
        void highlight.offsetHeight;
        highlight.style.transition = "";
        highlight.dataset.placed = "1";
      }
    };
    place();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(place) : null;
    observer?.observe(list);
    return () => observer?.disconnect();
  }, [active, collapsed, folded, items]);

  // Escape closes the phone menu and returns focus to its button.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const rail = collapsed; // labels hide only on wide containers (see the @2xl classes)
  const hideOnRail = rail ? "@2xl:sr-only" : "";
  const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2";

  return (
    <div
      {...props}
      className={`@container relative flex w-full overflow-hidden border ${className}`}
      style={
        {
          height,
          borderRadius,
          borderColor,
          backgroundColor: pageColor,
          color: textColor,
          outlineColor: accentColor,
          "--sb-width": `${rail ? 72 : width}px`,
          "--sb-hover": `color-mix(in srgb, ${mutedColor} 10%, transparent)`,
          ...style,
        } as CSSProperties
      }
    >
      {/* Narrow containers: a top bar with a menu button. */}
      <div
        className="absolute inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b px-3 @2xl:hidden"
        style={{ backgroundColor, borderColor }}
      >
        <a href="#" className={`inline-flex items-center gap-2 rounded-md font-semibold ${focusRing}`} style={{ outlineColor: accentColor }}>
          <BrandMark src={logo} name={brand} accentColor={accentColor} color={backgroundColor} className="size-7" />
          {brand}
        </a>
        <button
          ref={menuButtonRef}
          type="button"
          aria-expanded={menuOpen}
          aria-controls={`${id}-sidebar`}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
          className={`grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-[var(--sb-hover)] ${focusRing}`}
          style={{ outlineColor: accentColor }}
        >
          <Icon d={menuOpen ? CLOSE : MENU} />
        </button>
      </div>

      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
          className="absolute inset-0 top-14 z-10 bg-black/30 @2xl:hidden"
        />
      )}

      <aside
        id={`${id}-sidebar`}
        aria-label="Sidebar"
        className={`${menuOpen ? "flex" : "hidden"} absolute top-14 bottom-0 left-0 z-20 w-[min(18rem,85%)] flex-col border-r @2xl:static @2xl:flex @2xl:w-[var(--sb-width)] @2xl:shrink-0 @2xl:transition-[width] @2xl:duration-300 motion-reduce:transition-none`}
        style={{ backgroundColor, borderColor }}
      >
        <div className={`hidden h-16 shrink-0 items-center px-4 @2xl:flex ${rail ? "justify-center px-0" : ""}`}>
          <a href="#" className={`inline-flex min-w-0 items-center gap-2.5 rounded-md text-base font-semibold tracking-tight ${focusRing}`} style={{ outlineColor: accentColor }}>
            <BrandMark src={logo} name={brand} accentColor={accentColor} color={backgroundColor} className="size-8" />
            <span className={`truncate ${hideOnRail}`}>{brand}</span>
          </a>
        </div>

        <nav aria-label="Main" className={`min-h-0 flex-1 px-3 py-3 @2xl:pt-1 overflow-y-auto ${rail ? "@2xl:overflow-visible" : ""}`}>
          <div ref={listRef} className="relative">
            <span
              ref={highlightRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 rounded-lg opacity-0 transition-[transform,height,opacity] duration-300 ease-out motion-reduce:transition-none"
              style={{ backgroundColor: `color-mix(in srgb, ${accentColor} 12%, transparent)` }}
            >
              {indicator === "bar" && (
                <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-full" style={{ backgroundColor: accentColor }} />
              )}
            </span>

            {groups.map((group, groupIndex) => {
              const listId = `${id}-group-${groupIndex}`;
              const isFolded = !rail && folded.includes(group.section);
              const canFold = foldSections && !rail && group.section !== "";
              return (
                <div key={`${group.section}-${groupIndex}`} className={groupIndex > 0 ? "mt-4" : ""}>
                  {group.section &&
                    (canFold ? (
                      <button
                        type="button"
                        aria-expanded={!isFolded}
                        aria-controls={listId}
                        onClick={() =>
                          setFolded((list) =>
                            list.includes(group.section) ? list.filter((name) => name !== group.section) : [...list, group.section],
                          )
                        }
                        className={`mb-1 flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-1 text-xs font-semibold tracking-wide uppercase hover:bg-[var(--sb-hover)] ${focusRing}`}
                        style={{ color: mutedColor, outlineColor: accentColor }}
                      >
                        {group.section}
                        <Icon d={CHEVRON} className={`size-4 transition-transform motion-reduce:transition-none ${isFolded ? "-rotate-90" : ""}`} />
                      </button>
                    ) : (
                      <p
                        id={`${listId}-label`}
                        className={`mb-1 px-3 py-1 text-xs font-semibold tracking-wide uppercase ${hideOnRail}`}
                        style={{ color: mutedColor }}
                      >
                        {group.section}
                      </p>
                    ))}
                  {rail && groupIndex > 0 && (
                    <hr aria-hidden="true" className="mx-2 mb-3 hidden @2xl:block" style={{ borderColor }} />
                  )}
                  <ul
                    id={listId}
                    hidden={isFolded}
                    aria-labelledby={group.section && !canFold ? `${listId}-label` : undefined}
                    className="flex flex-col gap-0.5"
                  >
                    {group.items.map((item, itemIndex) => {
                      const isCurrent = item.label === active;
                      return (
                        <li key={`${item.label}-${itemIndex}`}>
                          <a
                            href={safeHref(item.href)}
                            aria-current={isCurrent ? "page" : undefined}
                            onClick={() => {
                              setActive(item.label);
                              setMenuOpen(false);
                              onNavigate?.(item);
                            }}
                            className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${isCurrent ? "font-semibold" : "font-medium hover:bg-[var(--sb-hover)]"} ${rail ? "@2xl:justify-center @2xl:px-0" : ""} ${focusRing}`}
                            style={{ color: isCurrent ? textColor : mutedColor, outlineColor: accentColor }}
                          >
                            <span className="relative shrink-0" style={{ color: isCurrent ? accentColor : undefined }}>
                              <Icon d={item.icon} />
                              {item.badge && rail && (
                                <span
                                  aria-hidden="true"
                                  className="absolute -top-0.5 -right-0.5 hidden size-2 rounded-full @2xl:block"
                                  style={{ backgroundColor: accentColor, boxShadow: `0 0 0 2px ${backgroundColor}` }}
                                />
                              )}
                            </span>
                            <span className={`min-w-0 flex-1 truncate ${hideOnRail}`}>{item.label}</span>
                            {item.badge && (
                              <span
                                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${hideOnRail}`}
                                style={{ backgroundColor: `color-mix(in srgb, ${accentColor} 14%, ${backgroundColor})`, color: textColor }}
                              >
                                <span className="sr-only">, </span>
                                {item.badge}
                              </span>
                            )}
                            {rail && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute left-full z-40 ml-3 hidden rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap shadow-lg @2xl:group-hover:block @2xl:group-focus-visible:block"
                                style={{ backgroundColor: textColor, color: backgroundColor }}
                              >
                                {item.label}
                              </span>
                            )}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </nav>

        <div className="shrink-0 border-t p-3" style={{ borderColor }}>
          {showUser && (
            <div className={`flex items-center gap-3 rounded-lg px-2 py-1.5 ${rail ? "@2xl:justify-center @2xl:px-0" : ""}`}>
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold"
                style={{ backgroundColor: accentColor, color: backgroundColor }}
              >
                {initials(userName)}
              </span>
              <span className={`min-w-0 flex-1 leading-tight ${hideOnRail}`}>
                <span className="block truncate text-sm font-semibold">{userName}</span>
                <span className="block truncate text-xs" style={{ color: mutedColor }}>
                  {userEmail}
                </span>
              </span>
            </div>
          )}
          {collapsible && (
            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              className={`mt-1 hidden w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-[var(--sb-hover)] @2xl:flex ${rail ? "justify-center px-0" : ""} ${focusRing}`}
              style={{ color: mutedColor, outlineColor: accentColor }}
            >
              <Icon d={rail ? EXPAND : COLLAPSE} />
              <span className={rail ? "sr-only" : ""}>{rail ? "Expand sidebar" : "Collapse sidebar"}</span>
            </button>
          )}
        </div>
      </aside>

      <div className="min-w-0 flex-1 overflow-y-auto pt-14 @2xl:pt-0">
        {children ?? (
          <div className="p-6 @2xl:p-8">
            <p className="text-sm" style={{ color: mutedColor }}>
              {brand}
            </p>
            <p className="mt-1 text-2xl font-semibold tracking-tight">{active}</p>
            <div aria-hidden="true" className="mt-6 grid gap-4 @lg:grid-cols-3">
              {[0, 1, 2].map((card) => (
                <div key={card} className="rounded-xl border p-4" style={{ backgroundColor, borderColor }}>
                  <div className="h-2.5 w-1/2 rounded-full" style={{ backgroundColor: `color-mix(in srgb, ${mutedColor} 25%, transparent)` }} />
                  <div className="mt-4 h-6 w-2/3 rounded-md" style={{ backgroundColor: `color-mix(in srgb, ${accentColor} 18%, transparent)` }} />
                </div>
              ))}
            </div>
            <div aria-hidden="true" className="mt-4 h-48 rounded-xl border" style={{ backgroundColor, borderColor }} />
          </div>
        )}
      </div>
    </div>
  );
}
