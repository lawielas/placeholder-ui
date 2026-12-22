"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";

export type DialSection = { id: string; label: string };

/** Height of one row on the drum, and how far the drum turns between rows. */
const ROW = 44;
const TURN = 24; // degrees
/** The drum's radius, so neighbouring rows just touch. */
const RADIUS = ROW / 2 / Math.tan(((TURN / 2) * Math.PI) / 180);
/** A section counts as "being read" once its top passes this line. */
const READ_LINE = 140;
/** Rows of the drum you can see at once. */
const VISIBLE = 7;

/**
 * The page's sections on a drum, like the dial of a safe seen from the
 * side. It's fixed in the middle of the screen; the section you're reading
 * sits in the window at the center, and the others roll around the drum,
 * growing as they come to the front and shrinking as they roll away. The
 * drum turns with the scroll, so it rolls as you read and when you jump.
 *
 * Underneath it's a list of ordinary links: screen readers get "On this
 * page" with the current one marked, and keyboard focus turns the drum to
 * the focused link without scrolling, so every section stays reachable.
 * The fade at the edges is a mask, so text never loses contrast.
 */
export function SectionDial({ sections }: { sections: DialSection[] }) {
  const [position, setPosition] = useState(0);
  const [focused, setFocused] = useState<number | null>(null);
  const frame = useRef(0);

  useEffect(() => {
    const measure = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const root = document.documentElement;
        if (window.innerHeight + window.scrollY >= root.scrollHeight - 2) {
          setPosition(sections.length - 1);
          return;
        }
        const tops = sections.map(
          (s) =>
            document.getElementById(s.id)?.getBoundingClientRect().top ??
            Infinity,
        );
        // The last section whose top has passed the reading line.
        let next = 0;
        tops.forEach((top, i) => {
          if (top <= READ_LINE) next = i;
        });
        setPosition(next);
      });
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame.current);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [sections]);

  function go(event: MouseEvent<HTMLAnchorElement>, id: string) {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    target.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
    // The heading takes focus so it's announced, without a second jump.
    const heading = target.querySelector<HTMLElement>("h1, h2") ?? target;
    if (!heading.hasAttribute("tabindex"))
      heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
    window.history.replaceState(window.history.state, "", `#${id}`);
  }

  const current = position;
  // Keyboard focus turns the drum to the focused link; otherwise it follows the scroll.
  const shown = focused ?? position;
  const fade =
    "linear-gradient(to bottom, transparent, black 24%, black 76%, transparent)";

  return (
    <nav
      aria-label="On this page"
      className="fixed top-1/2 z-30 w-44 -translate-y-1/2"
      // Line up with the page's left edge (max-w-7xl with px-6).
      style={{ left: "max(1.5rem, calc((100vw - 80rem) / 2 + 1.5rem))" }}
    >
      <div
        className="relative"
        style={{
          height: ROW * VISIBLE,
          perspective: 600,
          maskImage: fade,
          WebkitMaskImage: fade,
        }}
      >
        {/* The dial's pointer: a notch on each side of the current row. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2"
          style={{ height: ROW }}
        >
          <span className="absolute top-1/2 left-0 size-0 -translate-y-1/2 border-y-[5px] border-l-[7px] border-y-transparent border-l-ink" />
          <span className="absolute top-1/2 right-0 size-0 -translate-y-1/2 border-y-[5px] border-r-[7px] border-y-transparent border-r-ink" />
        </div>

        <ol
          className="pointer-events-none absolute inset-0"
          style={{ transformStyle: "preserve-3d" }}
        >
          {sections.map((section, i) => {
            const offset = i - shown;
            // Biggest in the window, smaller as it rolls away.
            const scale = Math.max(0.7, 1.15 - 0.15 * Math.abs(offset));
            return (
              <li
                key={section.id}
                className="absolute inset-x-0 top-1/2 flex items-center justify-center transition-transform duration-500 ease-out motion-reduce:transition-none"
                style={{
                  height: ROW,
                  marginTop: -ROW / 2,
                  transform: `translateZ(${-RADIUS}px) rotateX(${-offset * TURN}deg) translateZ(${RADIUS}px) scale(${scale})`,
                  backfaceVisibility: "hidden",
                  // Rows facing you sit on top; ones rolled away can't be clicked
                  // (they overlap), though keyboard focus still reaches them.
                  zIndex: 10 - Math.round(Math.abs(offset)),
                  pointerEvents: Math.abs(offset) > 2 ? "none" : "auto",
                }}
              >
                <a
                  href={`#${section.id}`}
                  onClick={(event) => go(event, section.id)}
                  onFocus={() => setFocused(i)}
                  onBlur={() => setFocused(null)}
                  aria-current={i === current ? "location" : undefined}
                  // Grey while rolled away; darkens to the normal text color as it
                  // turns into place.
                  className={`rounded-md px-2 py-1 text-center text-sm whitespace-nowrap transition-colors duration-500 hover:text-ink motion-reduce:transition-none ${
                    i === current ? "font-semibold text-ink" : "text-muted"
                  }`}
                >
                  {section.label}
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
