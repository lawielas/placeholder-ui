"use client";

import { useId, useRef, useState, type HTMLAttributes, type KeyboardEvent } from "react";

export type AccordionConfig = {
  items: string;
  allowMultiple: boolean;
  defaultOpen: number;
  icon: "chevron" | "plus";
  variant: "separated" | "joined";
  headingLevel: "h2" | "h3" | "h4";
  textColor: string;
  mutedColor: string;
  backgroundColor: string;
  borderColor: string;
  accentColor: string;
  borderRadius: number;
};

export const accordionDefaults: AccordionConfig = {
  // @pui-defaults-start
  items:
    "Do I need to install a package? | No. You copy the component's code into your project, so there's nothing to install or keep updated.\nDoes it work with Next.js and Vite? | Yes. Components are plain React and Tailwind CSS, so they work in Next.js, Vite, Remix and any React app.\nAre the components accessible? | Every component is keyboard friendly, checked with axe in three browsers, and meets WCAG AA contrast by default.\nCan I change the design? | Customize it in the studio, then keep editing the copied code. It's yours.",
  allowMultiple: false,
  defaultOpen: 1,
  icon: "chevron",
  variant: "separated",
  headingLevel: "h3",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  backgroundColor: "#FFFFFF",
  borderColor: "#E7E5E4",
  accentColor: "#6D28D9",
  borderRadius: 14,
  // @pui-defaults-end
};

type AccordionProps = Partial<AccordionConfig> & HTMLAttributes<HTMLDivElement>;

/** "Title | Content" lines become items. */
function parseItems(source: string) {
  return source.split("\n").flatMap((line) => {
    const split = line.indexOf("|");
    if (split < 0) return [];
    const title = line.slice(0, split).trim();
    const content = line.slice(split + 1).trim();
    return title ? [{ title, content }] : [];
  });
}

/**
 * Sections that open and close smoothly. Follows the WAI-ARIA accordion
 * pattern: each header is a button (aria-expanded, aria-controls) inside a
 * heading; each panel is a region labelled by its button; collapsed panels
 * are inert, so their content can't be tabbed to or read. Up/Down, Home and
 * End move between headers.
 */
export function Accordion({
  items: itemsText = accordionDefaults.items,
  allowMultiple = accordionDefaults.allowMultiple,
  defaultOpen = accordionDefaults.defaultOpen,
  icon = accordionDefaults.icon,
  variant = accordionDefaults.variant,
  headingLevel: Heading = accordionDefaults.headingLevel,
  textColor = accordionDefaults.textColor,
  mutedColor = accordionDefaults.mutedColor,
  backgroundColor = accordionDefaults.backgroundColor,
  borderColor = accordionDefaults.borderColor,
  accentColor = accordionDefaults.accentColor,
  borderRadius = accordionDefaults.borderRadius,
  className = "",
  style,
  ...props
}: AccordionProps) {
  const baseId = useId();
  const items = parseItems(itemsText);
  const [open, setOpen] = useState<Set<number>>(() => new Set(defaultOpen > 0 ? [defaultOpen - 1] : []));
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function toggle(index: number) {
    setOpen((current) => {
      const next = new Set(allowMultiple ? current : [...current].filter((item) => item === index));
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = items.length - 1;
    const target =
      event.key === "ArrowDown" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowUp" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : null;
    if (target === null) return;
    event.preventDefault();
    buttons.current[target]?.focus();
  }

  const joined = variant === "joined";

  return (
    <div
      {...props}
      className={`w-full max-w-xl ${joined ? "overflow-hidden border shadow-sm" : "flex flex-col gap-2"} ${className}`}
      style={{ color: textColor, ...(joined && { backgroundColor, borderColor, borderRadius }), ...style }}
    >
      {items.map((item, index) => {
        const expanded = open.has(index);
        const buttonId = `${baseId}-button-${index}`;
        const panelId = `${baseId}-panel-${index}`;
        return (
          <div
            key={index}
            className={joined ? (index > 0 ? "border-t" : "") : "border shadow-sm"}
            style={joined ? { borderColor } : { backgroundColor, borderColor, borderRadius }}
          >
            <Heading className="m-0 text-base font-semibold">
              <button
                ref={(node) => {
                  buttons.current[index] = node;
                }}
                id={buttonId}
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => toggle(index)}
                onKeyDown={(event) => moveFocus(event, index)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2"
                style={{ outlineColor: accentColor, borderRadius: joined ? 0 : borderRadius }}
              >
                <span>{item.title}</span>
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  aria-hidden="true"
                  fill="none"
                  stroke={accentColor}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`shrink-0 transition-transform duration-300 motion-reduce:transition-none ${
                    expanded ? (icon === "plus" ? "rotate-45" : "rotate-180") : ""
                  }`}
                >
                  {icon === "plus" ? <path d="M12 5v14M5 12h14" /> : <path d="m6 9 6 6 6-6" />}
                </svg>
              </button>
            </Heading>
            {/* Rows animate from 0fr to 1fr: a smooth height without measuring. */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              inert={!expanded}
              data-state={expanded ? "open" : "closed"}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="m-0 px-5 pb-4 leading-relaxed" style={{ color: mutedColor }}>
                  {item.content}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
