"use client";

import { useId, useState, type HTMLAttributes, type ReactNode } from "react";

export type CompareSliderConfig = {
  beforeImage: string;
  afterImage: string;
  beforeAlt: string;
  afterAlt: string;
  beforeLabel: string;
  afterLabel: string;
  sliderLabel: string;
  start: number;
  showLabels: boolean;
  aspect: "16/9" | "4/3" | "1/1" | "3/4";
  width: number;
  handleColor: string;
  borderRadius: number;
};

export const compareSliderDefaults: CompareSliderConfig = {
  // @pui-defaults-start
  beforeImage: "",
  afterImage: "",
  beforeAlt: "A pencil sketch of mountains at sunset",
  afterAlt: "The same mountains at sunset, in full color",
  beforeLabel: "Before",
  afterLabel: "After",
  sliderLabel: "Compare before and after",
  start: 50,
  showLabels: true,
  aspect: "16/9",
  width: 560,
  handleColor: "#FFFFFF",
  borderRadius: 16,
  // @pui-defaults-end
};

type CompareSliderProps = Partial<CompareSliderConfig> &
  HTMLAttributes<HTMLDivElement> & {
    /** Custom content instead of the images. */
    before?: ReactNode;
    after?: ReactNode;
  };

/** The built-in demo picture: mountains at sunset, as a sketch or in color. */
function Scene({ color, label }: { color: boolean; label: string }) {
  const c = color
    ? { sky: ["#1E1B4B", "#9D174D", "#F59E0B"], sun: "#FDE68A", far: "#7C3AED", mid: "#4C1D95", near: "#1E1B4B", water: "#312E81" }
    : { sky: ["#F5F5F4", "#E7E5E4", "#D6D3D1"], sun: "#FAFAF9", far: "#A8A29E", mid: "#78716C", near: "#44403C", water: "#E7E5E4" };
  const stroke = color ? "none" : "#292524";
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label} className="block size-full">
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.sky[0]} />
          <stop offset="0.6" stopColor={c.sky[1]} />
          <stop offset="1" stopColor={c.sky[2]} />
        </linearGradient>
      </defs>
      <rect width="160" height="90" fill={`url(#sky-${id})`} />
      <circle cx="112" cy="50" r="13" fill={c.sun} stroke={stroke} strokeWidth="0.6" />
      <path d="M0 62 L26 34 L46 52 L70 26 L98 56 L122 38 L160 60 V90 H0 Z" fill={c.far} stroke={stroke} strokeWidth="0.6" />
      <path d="M0 70 L30 50 L52 64 L80 44 L110 66 L136 52 L160 68 V90 H0 Z" fill={c.mid} stroke={stroke} strokeWidth="0.6" />
      <path d="M0 78 Q40 70 80 76 T160 74 V90 H0 Z" fill={c.water} stroke={stroke} strokeWidth="0.6" />
      <path d="M0 84 L18 76 L34 82 L58 74 L84 84 L118 76 L160 84 V90 H0 Z" fill={c.near} stroke={stroke} strokeWidth="0.6" />
    </svg>
  );
}

/**
 * A before/after comparison with a draggable divider. Underneath it's a
 * native range input, so dragging, tapping, arrow keys (Home/End too) and
 * screen readers all work. Shows your images, or a built-in demo picture.
 */
export function CompareSlider({
  beforeImage = compareSliderDefaults.beforeImage,
  afterImage = compareSliderDefaults.afterImage,
  beforeAlt = compareSliderDefaults.beforeAlt,
  afterAlt = compareSliderDefaults.afterAlt,
  beforeLabel = compareSliderDefaults.beforeLabel,
  afterLabel = compareSliderDefaults.afterLabel,
  sliderLabel = compareSliderDefaults.sliderLabel,
  start = compareSliderDefaults.start,
  showLabels = compareSliderDefaults.showLabels,
  aspect = compareSliderDefaults.aspect,
  width = compareSliderDefaults.width,
  handleColor = compareSliderDefaults.handleColor,
  borderRadius = compareSliderDefaults.borderRadius,
  before,
  after,
  className = "",
  style,
  ...props
}: CompareSliderProps) {
  const [position, setPosition] = useState(start);
  const [keyboardFocus, setKeyboardFocus] = useState(false);

  /* eslint-disable @next/next/no-img-element -- exported code works in any React app, not only Next.js */
  const beforeContent = before ?? (beforeImage ? <img src={beforeImage} alt={beforeAlt} className="block size-full object-cover" draggable={false} /> : <Scene color={false} label={beforeAlt} />);
  const afterContent = after ?? (afterImage ? <img src={afterImage} alt={afterAlt} className="block size-full object-cover" draggable={false} /> : <Scene color label={afterAlt} />);
  /* eslint-enable @next/next/no-img-element */
  const chip = "pointer-events-none absolute top-3 rounded-full bg-black/65 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur";

  return (
    <div
      {...props}
      className={`relative max-w-full overflow-hidden shadow-xl select-none ${className}`}
      style={{ width, aspectRatio: aspect, borderRadius, ...style }}
    >
      {/* After fills the frame; before sits on top, clipped to the divider. */}
      <div className="absolute inset-0">{afterContent}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        {beforeContent}
      </div>

      {showLabels && (
        <>
          <span aria-hidden="true" className={`${chip} left-3`}>{beforeLabel}</span>
          <span aria-hidden="true" className={`${chip} right-3`}>{afterLabel}</span>
        </>
      )}

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={position}
        aria-label={sliderLabel}
        aria-valuetext={`${position}% ${beforeLabel.toLowerCase()}, ${100 - position}% ${afterLabel.toLowerCase()}`}
        onChange={(event) => setPosition(Number(event.target.value))}
        onFocus={(event) => setKeyboardFocus(event.currentTarget.matches(":focus-visible"))}
        onBlur={() => setKeyboardFocus(false)}
        className="absolute inset-0 z-10 m-0 size-full cursor-ew-resize appearance-none opacity-0 touch-pan-y"
      />

      {/* The divider and handle (visual only; the range input does the work). */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 z-0 w-0.5 -translate-x-1/2" style={{ left: `${position}%`, backgroundColor: handleColor }}>
        <span
          className={`absolute top-1/2 left-1/2 grid size-10 -translate-1/2 place-items-center rounded-full shadow-lg outline-offset-2 ${keyboardFocus ? "outline-3" : ""}`}
          style={{ backgroundColor: handleColor, color: "#1C1917", outlineColor: handleColor }}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </span>
      </div>
    </div>
  );
}
