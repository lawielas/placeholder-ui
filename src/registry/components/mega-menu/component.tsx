"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
} from "react";

import { BrandMark } from "../../shared/parts/brand-mark";
import { Icon } from "../../shared/parts/icon";
import { safeHref } from "../../shared/parts/safe-href";

export type MegaMenuLink = { label: string; href: string };

export type MegaMenuItem = {
  label: string;
  href: string;
  description: string;
  /** With links, the item opens a panel; without, it's a plain link. */
  links: MegaMenuLink[];
};

export type MegaMenuConfig = {
  brand: string;
  /** Your logo as an image URL or data URL; empty shows the sample mark. */
  logo: string;
  menus: MegaMenuItem[];
  openOnHover: boolean;
  showSearch: boolean;
  secondaryLabel: string;
  ctaLabel: string;
  showCta: boolean;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  ctaTextColor: string;
  borderColor: string;
  height: number;
  maxWidth: number;
  borderRadius: number;
};

export const megaMenuDefaults: MegaMenuConfig = {
  // @pui-defaults-start
  brand: "Acme",
  logo: "",
  menus: [
    {
      label: "Product",
      href: "/product",
      description: "Everything you need to plan, build and ship, in one place.",
      links: [
        { label: "Analytics", href: "/analytics" },
        { label: "Automations", href: "/automations" },
        { label: "Integrations", href: "/integrations" },
        { label: "Security", href: "/security" },
        { label: "Changelog", href: "/changelog" },
        { label: "Roadmap", href: "/roadmap" },
      ],
    },
    {
      label: "Solutions",
      href: "/solutions",
      description: "Set up for the way your team works, at any size.",
      links: [
        { label: "Startups", href: "/startups" },
        { label: "Enterprise", href: "/enterprise" },
        { label: "Agencies", href: "/agencies" },
        { label: "Education", href: "/education" },
      ],
    },
    {
      label: "Resources",
      href: "/resources",
      description: "Learn the ropes, get help and meet the community.",
      links: [
        { label: "Docs", href: "/docs" },
        { label: "Guides", href: "/guides" },
        { label: "Blog", href: "/blog" },
        { label: "Community", href: "/community" },
      ],
    },
    { label: "Pricing", href: "/pricing", description: "", links: [] },
  ],
  openOnHover: true,
  showSearch: true,
  secondaryLabel: "Log in",
  ctaLabel: "Get started",
  showCta: true,
  backgroundColor: "#FFFFFF",
  textColor: "#0C0A09",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  ctaTextColor: "#FFFFFF",
  borderColor: "#E7E5E4",
  height: 64,
  maxWidth: 1040,
  borderRadius: 16,
  // @pui-defaults-end
};

type MegaMenuProps = Partial<MegaMenuConfig> &
  ComponentPropsWithoutRef<"header"> & {
    brandHref?: string;
    secondaryHref?: string;
    ctaHref?: string;
    /** Where the search form sends its query (as ?q=). */
    searchAction?: string;
  };

/** The parts of a key event the Tab steering reads. */
type TabKey = { key: string; shiftKey: boolean; target: EventTarget; preventDefault(): void };

const CHEVRON = "M6 9l6 6 6-6";
const ARROW = "M5 12h14M12 5l7 7-7 7";
const SEARCH = "M21 21l-4.34-4.34M3 11a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z";
const MENU = "M4 7h16M4 12h16M4 17h16";
const CLOSE = "M18 6 6 18M6 6l12 12";

/**
 * A top navigation bar whose items open wide panels of links. It follows
 * the disclosure pattern: each item is a button that shows or hides its
 * panel, Escape closes it, and leaving the bar closes it. A highlight
 * glides between items under the pointer. On narrow containers the items
 * fold into a menu with expandable sections.
 */
export function MegaMenu({
  brand = megaMenuDefaults.brand,
  logo = megaMenuDefaults.logo,
  menus = megaMenuDefaults.menus,
  openOnHover = megaMenuDefaults.openOnHover,
  showSearch = megaMenuDefaults.showSearch,
  secondaryLabel = megaMenuDefaults.secondaryLabel,
  ctaLabel = megaMenuDefaults.ctaLabel,
  showCta = megaMenuDefaults.showCta,
  backgroundColor = megaMenuDefaults.backgroundColor,
  textColor = megaMenuDefaults.textColor,
  mutedColor = megaMenuDefaults.mutedColor,
  accentColor = megaMenuDefaults.accentColor,
  ctaTextColor = megaMenuDefaults.ctaTextColor,
  borderColor = megaMenuDefaults.borderColor,
  height = megaMenuDefaults.height,
  maxWidth = megaMenuDefaults.maxWidth,
  borderRadius = megaMenuDefaults.borderRadius,
  brandHref = "#",
  secondaryHref = "#",
  ctaHref = "#",
  searchAction = "/search",
  className = "",
  style,
  ...props
}: MegaMenuProps) {
  const id = useId();
  const [open, setOpen] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<number | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const openedByHover = useRef(false);

  // Focus lands in the search field when it opens.
  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const panelId = (index: number) => `${id}-panel-${index}`;
  const buttonId = (index: number) => `${id}-button-${index}`;

  const close = (returnFocus: boolean) => {
    if (returnFocus && open !== null) document.getElementById(buttonId(open))?.focus();
    setOpen(null);
    setSearchOpen(false);
    setMobileOpen(false);
  };

  // Escape closes whatever is open; a press outside the bar closes it too.
  useEffect(() => {
    if (open === null && !searchOpen && !mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (open !== null) document.getElementById(buttonId(open))?.focus();
      else if (mobileOpen) document.getElementById(`${id}-toggle`)?.focus();
      else if (searchOpen) document.getElementById(`${id}-search-toggle`)?.focus();
      setOpen(null);
      setSearchOpen(false);
      setMobileOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setOpen(null);
        setSearchOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
    // buttonId only depends on id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, searchOpen, mobileOpen, id]);

  // A soft entrance for the open panel (skipped with reduced motion).
  useEffect(() => {
    if (open === null) return;
    const panel = document.getElementById(panelId(open));
    if (!panel || typeof panel.animate !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const animation = panel.animate(
      [
        { opacity: 0, transform: "translateY(-6px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 200, easing: "ease-out" },
    );
    return () => animation.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  /** Glide the highlight to an item, or fade it out. */
  const glide = (target: HTMLElement | null) => {
    const glow = glowRef.current;
    if (!glow) return;
    if (!target) {
      glow.style.opacity = "0";
      return;
    }
    const first = glow.style.opacity !== "1";
    if (first) glow.style.transition = "opacity 150ms";
    glow.style.transform = `translateX(${target.offsetLeft}px)`;
    glow.style.width = `${target.offsetWidth}px`;
    glow.style.opacity = "1";
    if (first) {
      void glow.offsetWidth;
      glow.style.transition = "";
    }
  };

  const openPanel = (index: number, byHover: boolean) => {
    openedByHover.current = byHover;
    setOpen(index);
    setSearchOpen(false);
  };

  // The panels sit after the bar in the page, so Tab is steered: from an
  // open item into its panel, and from the panel's end on to the next item.
  const panelLinks = (index: number) =>
    Array.from(document.getElementById(panelId(index))?.querySelectorAll<HTMLElement>("a[href]") ?? []);
  const topItems = () => Array.from(listRef.current?.querySelectorAll<HTMLElement>(":scope > li > :is(a, button)") ?? []);

  const onItemKeyDown = (event: TabKey, index: number) => {
    if (event.key !== "Tab" || event.shiftKey || open !== index) return;
    const first = panelLinks(index)[0];
    if (!first) return;
    event.preventDefault();
    first.focus();
  };

  const onPanelKeyDown = (event: TabKey, index: number) => {
    if (event.key !== "Tab") return;
    const links = panelLinks(index);
    const button = document.getElementById(buttonId(index));
    if (event.shiftKey && event.target === links[0]) {
      event.preventDefault();
      button?.focus();
    } else if (!event.shiftKey && event.target === links[links.length - 1]) {
      const items = topItems();
      const next = items[items.indexOf(button as HTMLElement) + 1];
      if (!next) return;
      event.preventDefault();
      setOpen(null);
      next.focus();
    }
  };

  const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2";
  const itemClass = `relative z-10 inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:text-[var(--mm-text)] ${focusRing}`;
  const openMenu = open !== null ? menus[open] : null;

  const cta = showCta && ctaLabel && (
    <a
      href={safeHref(ctaHref)}
      className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90 ${focusRing}`}
      style={{ backgroundColor: accentColor, color: ctaTextColor, outlineColor: accentColor }}
    >
      {ctaLabel}
    </a>
  );

  return (
    <header
      {...props}
      ref={headerRef}
      onMouseLeave={() => {
        if (openedByHover.current) setOpen(null);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(null);
          setSearchOpen(false);
        }
      }}
      className={`@container w-full overflow-hidden border ${className}`}
      style={
        {
          maxWidth,
          backgroundColor,
          borderColor,
          borderRadius,
          color: textColor,
          outlineColor: accentColor,
          "--mm-text": textColor,
          "--mm-hover": `color-mix(in srgb, ${mutedColor} 10%, transparent)`,
          ...style,
        } as CSSProperties
      }
    >
      <div className="flex items-center gap-4 px-4" style={{ height }}>
        <a
          href={safeHref(brandHref)}
          className={`inline-flex shrink-0 items-center gap-2 rounded-md text-base font-semibold tracking-tight ${focusRing}`}
          style={{ outlineColor: accentColor }}
        >
          <BrandMark src={logo} name={brand} accentColor={accentColor} color={backgroundColor} className="size-7" />
          {brand}
        </a>

        <nav aria-label="Main" className="hidden flex-1 @3xl:block">
          <ul ref={listRef} className="relative flex items-center gap-1" onMouseLeave={() => glide(null)}>
            <span
              ref={glowRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 rounded-lg opacity-0 transition-[transform,width,opacity] duration-200 ease-out motion-reduce:transition-none"
              style={{ backgroundColor: "var(--mm-hover)" }}
            />
            {menus.map((menu, index) => {
              const hasPanel = menu.links.length > 0;
              const isOpen = open === index;
              return (
                <li
                  key={`${menu.label}-${index}`}
                  onMouseEnter={(event) => {
                    glide(event.currentTarget.firstElementChild as HTMLElement);
                    if (openOnHover && hasPanel) openPanel(index, true);
                    else if (openOnHover && openedByHover.current) setOpen(null);
                  }}
                >
                  {hasPanel ? (
                    <button
                      id={buttonId(index)}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId(index)}
                      onFocus={(event) => glide(event.currentTarget)}
                      onKeyDown={(event) => onItemKeyDown(event, index)}
                      onClick={() => {
                        if (isOpen && openedByHover.current) openedByHover.current = false;
                        else if (isOpen) setOpen(null);
                        else openPanel(index, false);
                      }}
                      className={itemClass}
                      style={{ color: isOpen ? textColor : mutedColor, outlineColor: accentColor }}
                    >
                      {menu.label}
                      <Icon d={CHEVRON} className={`size-4 transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                  ) : (
                    <a
                      href={safeHref(menu.href)}
                      onFocus={(event) => glide(event.currentTarget)}
                      className={itemClass}
                      style={{ color: mutedColor, outlineColor: accentColor }}
                    >
                      {menu.label}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {showSearch && (
            <button
              id={`${id}-search-toggle`}
              type="button"
              aria-expanded={searchOpen}
              aria-controls={`${id}-search`}
              aria-label="Search"
              onClick={() => {
                setSearchOpen((value) => !value);
                setOpen(null);
              }}
              className={`grid size-10 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-[var(--mm-hover)] ${focusRing}`}
              style={{ color: mutedColor, outlineColor: accentColor }}
            >
              <Icon d={SEARCH} />
            </button>
          )}
          {secondaryLabel && (
            <a
              href={safeHref(secondaryHref)}
              className={`hidden rounded-lg px-3 py-2 text-sm font-medium hover:bg-[var(--mm-hover)] @3xl:inline-flex ${focusRing}`}
              style={{ color: textColor, outlineColor: accentColor }}
            >
              {secondaryLabel}
            </a>
          )}
          <div className="hidden @3xl:block">{cta}</div>
          <button
            id={`${id}-toggle`}
            type="button"
            aria-expanded={mobileOpen}
            aria-controls={`${id}-mobile`}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => {
              setMobileOpen((value) => !value);
              setSearchOpen(false);
            }}
            className={`grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-[var(--mm-hover)] @3xl:hidden ${focusRing}`}
            style={{ outlineColor: accentColor }}
          >
            <Icon d={mobileOpen ? CLOSE : MENU} />
          </button>
        </div>
      </div>

      {showSearch && (
        <form
          id={`${id}-search`}
          role="search"
          action={safeHref(searchAction)}
          hidden={!searchOpen}
          className="border-t px-4 py-3"
          style={{ borderColor }}
        >
          <label htmlFor={`${id}-q`} className="sr-only">
            Search {brand}
          </label>
          <div className="flex items-center gap-2 rounded-lg border px-3" style={{ borderColor }}>
            <span style={{ color: mutedColor }}>
              <Icon d={SEARCH} className="size-4" />
            </span>
            <input
              id={`${id}-q`}
              name="q"
              type="search"
              placeholder={`Search ${brand}…`}
              ref={searchRef}
              className="h-10 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-[var(--mm-placeholder)]"
              style={{ "--mm-placeholder": mutedColor } as CSSProperties}
            />
          </div>
        </form>
      )}

      {/* Desktop panels: one per item with links, in the page flow. */}
      {menus.map((menu, index) =>
        menu.links.length > 0 ? (
          <div
            key={`${menu.label}-${index}`}
            id={panelId(index)}
            role="region"
            aria-labelledby={buttonId(index)}
            hidden={open !== index}
            onKeyDown={(event) => onPanelKeyDown(event, index)}
            className="hidden border-t @3xl:block"
            style={{ borderColor }}
          >
            {open === index && openMenu && (
              <div className="grid grid-cols-[minmax(0,15rem)_1fr] gap-8 p-6">
                <div className="rounded-xl p-5" style={{ backgroundColor: `color-mix(in srgb, ${accentColor} 8%, ${backgroundColor})` }}>
                  <p className="text-base font-semibold">{menu.label}</p>
                  {menu.description && (
                    <p className="mt-2 text-sm leading-relaxed" style={{ color: mutedColor }}>
                      {menu.description}
                    </p>
                  )}
                  <a
                    href={safeHref(menu.href)}
                    onClick={() => close(false)}
                    className={`group mt-4 inline-flex items-center gap-1.5 rounded-md text-sm font-semibold ${focusRing}`}
                    style={{ color: textColor, outlineColor: accentColor }}
                  >
                    All of {menu.label}
                    <Icon d={ARROW} className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                  </a>
                </div>
                <ul className="grid max-w-xl content-start gap-1 @4xl:grid-cols-2">
                  {menu.links.map((link, linkIndex) => (
                    <li key={`${link.label}-${linkIndex}`}>
                      <a
                        href={safeHref(link.href)}
                        onClick={() => close(false)}
                        className={`group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--mm-hover)] ${focusRing}`}
                        style={{ color: textColor, outlineColor: accentColor }}
                      >
                        {link.label}
                        <span
                          aria-hidden="true"
                          className="-translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none"
                          style={{ color: accentColor }}
                        >
                          <Icon d={ARROW} className="size-4" />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : null,
      )}

      {/* Narrow containers: every item in one menu, with expandable sections. */}
      <div id={`${id}-mobile`} hidden={!mobileOpen} className="border-t px-3 pt-2 pb-3 @3xl:hidden" style={{ borderColor }}>
        <nav aria-label="Main mobile">
          <ul className="flex flex-col">
            {menus.map((menu, index) => {
              const sectionId = `${id}-section-${index}`;
              const expanded = mobileSection === index;
              return (
                <li key={`${menu.label}-${index}`}>
                  {menu.links.length > 0 ? (
                    <>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={sectionId}
                        onClick={() => setMobileSection(expanded ? null : index)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-[var(--mm-hover)] ${focusRing}`}
                        style={{ color: textColor, outlineColor: accentColor }}
                      >
                        {menu.label}
                        <Icon d={CHEVRON} className={`size-4 transition-transform motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`} />
                      </button>
                      <ul id={sectionId} hidden={!expanded} className="mb-1 ml-3 border-l pl-2" style={{ borderColor }}>
                        {[{ label: `All of ${menu.label}`, href: menu.href }, ...menu.links].map((link, linkIndex) => (
                          <li key={`${link.label}-${linkIndex}`}>
                            <a
                              href={safeHref(link.href)}
                              onClick={() => setMobileOpen(false)}
                              className={`block rounded-lg px-3 py-2 text-sm hover:bg-[var(--mm-hover)] ${focusRing}`}
                              style={{ color: mutedColor, outlineColor: accentColor }}
                            >
                              {link.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <a
                      href={safeHref(menu.href)}
                      onClick={() => setMobileOpen(false)}
                      className={`block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-[var(--mm-hover)] ${focusRing}`}
                      style={{ color: textColor, outlineColor: accentColor }}
                    >
                      {menu.label}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
        {(secondaryLabel || cta) && (
          <div className="mt-3 flex flex-col gap-2 px-1 [&>a]:w-full">
            {secondaryLabel && (
              <a
                href={safeHref(secondaryHref)}
                className={`inline-flex items-center justify-center rounded-lg border px-4 py-2 text-sm font-semibold ${focusRing}`}
                style={{ borderColor, color: textColor, outlineColor: accentColor }}
              >
                {secondaryLabel}
              </a>
            )}
            {cta}
          </div>
        )}
      </div>
    </header>
  );
}
