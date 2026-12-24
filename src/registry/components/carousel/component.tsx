"use client";

import { Children, useId, useRef, useState, type ComponentPropsWithoutRef } from "react";

import { Icon } from "../../shared/parts/icon";

export type CarouselSlide = { title: string; text: string; color: string };

export type CarouselConfig = {
  label: string;
  slides: CarouselSlide[];
  perView: number;
  gap: number;
  showArrows: boolean;
  showDots: boolean;
  slideTextColor: string;
  controlColor: string;
  onControlColor: string;
  borderRadius: number;
  height: number;
};

export const carouselDefaults: CarouselConfig = {
  // @pui-defaults-start
  label: "Weekend trips",
  slides: [
    { title: "Lisbon", text: "Tiled streets and a tram to the river", color: "#9A3412" },
    { title: "Tromsø", text: "Northern lights from a cabin window", color: "#155E75" },
    { title: "Oaxaca", text: "Markets, mezcal and mountain roads", color: "#9D174D" },
    { title: "Kyoto", text: "Early temples before the crowds", color: "#3F6212" },
    { title: "Essaouira", text: "Wind, blue boats and grilled fish", color: "#1E40AF" },
  ],
  perView: 1,
  gap: 16,
  showArrows: true,
  showDots: true,
  slideTextColor: "#FFFFFF",
  controlColor: "#1C1917",
  onControlColor: "#FFFFFF",
  borderRadius: 18,
  height: 220,
  // @pui-defaults-end
};

type CarouselProps = Partial<CarouselConfig> & ComponentPropsWithoutRef<"section">;

/**
 * A row of slides that scrolls natively: swipe, trackpad, wheel and keyboard
 * all work, and the buttons only scroll it for you. Nothing moves on its
 * own. Pass children to use your own slides.
 */
export function Carousel({
  label = carouselDefaults.label,
  slides = carouselDefaults.slides,
  perView = carouselDefaults.perView,
  gap = carouselDefaults.gap,
  showArrows = carouselDefaults.showArrows,
  showDots = carouselDefaults.showDots,
  slideTextColor = carouselDefaults.slideTextColor,
  controlColor = carouselDefaults.controlColor,
  onControlColor = carouselDefaults.onControlColor,
  borderRadius = carouselDefaults.borderRadius,
  height = carouselDefaults.height,
  className = "",
  style,
  children,
  ...props
}: CarouselProps) {
  const id = useId();
  const trackRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  const items = children
    ? Children.toArray(children)
    : slides.map((slide, index) => (
        <div key={index} className="flex h-full flex-col justify-end p-6" style={{ backgroundColor: slide.color, color: slideTextColor }}>
          <p className="m-0 text-2xl font-semibold tracking-tight">{slide.title}</p>
          <p className="m-0 mt-1 text-sm">{slide.text}</p>
        </div>
      ));
  // The last stop shows the last slides together, so there are fewer stops than slides.
  const stops = Math.max(1, items.length - perView + 1);
  const current = Math.min(active, stops - 1);

  function goTo(index: number) {
    const track = trackRef.current;
    const slide = track?.children[Math.min(stops - 1, Math.max(0, index))] as HTMLElement | undefined;
    // Smooth or instant is up to the CSS, which respects reduced motion.
    if (track && slide) track.scrollLeft = slide.offsetLeft - track.offsetLeft;
  }

  function onScroll() {
    const track = trackRef.current;
    const step = track?.children[1] ? (track.children[1] as HTMLElement).offsetLeft - (track.children[0] as HTMLElement).offsetLeft : 0;
    if (track && step > 0) setActive(Math.min(stops - 1, Math.round(track.scrollLeft / step)));
  }

  const arrow =
    "grid size-11 cursor-pointer place-items-center rounded-full transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:pointer-events-none aria-disabled:opacity-35 motion-reduce:transition-none";
  const arrowStyle = { backgroundColor: controlColor, color: onControlColor, outlineColor: controlColor };

  return (
    <section
      {...props}
      aria-roledescription="carousel"
      aria-label={label}
      className={`w-full max-w-2xl ${className}`}
      style={style}
    >
      <ul
        ref={trackRef}
        id={`${id}-track`}
        tabIndex={0}
        aria-label={`${label} slides`}
        onScroll={onScroll}
        className="m-0 flex list-none snap-x snap-mandatory overflow-x-auto scroll-smooth p-0 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 motion-reduce:scroll-auto"
        style={{ gap, borderRadius, outlineColor: controlColor }}
      >
        {items.map((item, index) => (
          <li
            key={index}
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${items.length}`}
            className="shrink-0 snap-start overflow-hidden"
            style={{ width: `calc((100% - ${(perView - 1) * gap}px) / ${perView})`, height, borderRadius }}
          >
            {item}
          </li>
        ))}
      </ul>

      {(showArrows || showDots) && stops > 1 && (
        <div className="mt-4 flex items-center justify-between gap-4">
          {showDots ? (
            <div className="flex flex-wrap">
              {Array.from({ length: stops }, (_, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={index === current || undefined}
                  onClick={() => goTo(index)}
                  className="group grid size-6 cursor-pointer place-items-center rounded-full focus-visible:outline-2"
                  style={{ outlineColor: controlColor }}
                >
                  <span
                    className={`h-2 rounded-full transition-[width,opacity] motion-reduce:transition-none ${index === current ? "w-5" : "w-2 opacity-60 group-hover:opacity-90"}`}
                    style={{ backgroundColor: controlColor }}
                  />
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}
          {showArrows && (
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Previous slide"
                aria-controls={`${id}-track`}
                aria-disabled={current === 0 || undefined}
                onClick={() => goTo(current - 1)}
                className={arrow}
                style={arrowStyle}
              >
                <Icon d="m15 18-6-6 6-6" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                aria-controls={`${id}-track`}
                aria-disabled={current === stops - 1 || undefined}
                onClick={() => goTo(current + 1)}
                className={arrow}
                style={arrowStyle}
              >
                <Icon d="m9 18 6-6-6-6" />
              </button>
            </div>
          )}
        </div>
      )}
      <p role="status" className="sr-only">
        Slide {current + 1} of {items.length}
      </p>
    </section>
  );
}
