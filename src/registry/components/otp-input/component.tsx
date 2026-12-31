"use client";

import {
  Fragment,
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

export type OtpInputConfig = {
  label: string;
  length: number;
  splitInMiddle: boolean;
  textColor: string;
  labelColor: string;
  backgroundColor: string;
  borderColor: string;
  accentColor: string;
  successColor: string;
  boxSize: number;
  borderRadius: number;
};

export const otpInputDefaults: OtpInputConfig = {
  // @pui-defaults-start
  label: "Verification code",
  length: 6,
  splitInMiddle: true,
  textColor: "#0C0A09",
  labelColor: "#44403C",
  backgroundColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  accentColor: "#7C3AED",
  successColor: "#15803D",
  boxSize: 48,
  borderRadius: 12,
  // @pui-defaults-end
};

type OtpInputProps = Partial<OtpInputConfig> &
  Omit<ComponentPropsWithoutRef<"fieldset">, "onChange"> & {
    onChange?: (code: string) => void;
    /** Called once every box is filled. */
    onComplete?: (code: string) => void;
  };

/**
 * One-time code entry: typing moves forward, Backspace moves back, arrow
 * keys move between boxes, and pasting a code fills every box.
 */
export function OtpInput({
  label = otpInputDefaults.label,
  length = otpInputDefaults.length,
  splitInMiddle = otpInputDefaults.splitInMiddle,
  textColor = otpInputDefaults.textColor,
  labelColor = otpInputDefaults.labelColor,
  backgroundColor = otpInputDefaults.backgroundColor,
  borderColor = otpInputDefaults.borderColor,
  accentColor = otpInputDefaults.accentColor,
  successColor = otpInputDefaults.successColor,
  boxSize = otpInputDefaults.boxSize,
  borderRadius = otpInputDefaults.borderRadius,
  onChange,
  onComplete,
  className = "",
  style,
  ...props
}: OtpInputProps) {
  const labelId = useId();
  const [digits, setDigits] = useState<string[]>(() => Array(length).fill(""));
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  // Resize when `length` changes (e.g. in the studio).
  const cells = digits.length === length ? digits : Array.from({ length }, (_, i) => digits[i] ?? "");
  const complete = cells.every(Boolean);

  function commit(next: string[]) {
    setDigits(next);
    const code = next.join("");
    onChange?.(code);
    if (next.every(Boolean)) onComplete?.(code);
  }

  function focus(index: number) {
    inputs.current[Math.max(0, Math.min(length - 1, index))]?.focus();
  }

  function fill(from: number, text: string) {
    const chars = text.replace(/\D/g, "").slice(0, length - from).split("");
    if (chars.length === 0) return;
    const next = [...cells];
    chars.forEach((char, offset) => (next[from + offset] = char));
    commit(next);
    focus(from + chars.length);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key === "Backspace" && !cells[index] && index > 0) {
      event.preventDefault();
      const next = [...cells];
      next[index - 1] = "";
      commit(next);
      focus(index - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focus(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focus(index + 1);
    }
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>, index: number) {
    event.preventDefault();
    fill(index, event.clipboardData.getData("text"));
  }

  const middle = Math.ceil(length / 2);

  return (
    <fieldset {...props} aria-labelledby={labelId} className={`min-w-0 space-y-2 ${className}`} style={style}>
      <legend id={labelId} className="mb-2 text-sm font-medium" style={{ color: labelColor }}>
        {label}
      </legend>
      <div className="flex items-center gap-2">
        {cells.map((digit, index) => (
          <Fragment key={index}>
            {splitInMiddle && index === middle && (
              <span aria-hidden="true" className="h-0.5 w-3 shrink-0 rounded-full" style={{ backgroundColor: borderColor }} />
            )}
            <input
              ref={(element) => {
                inputs.current[index] = element;
              }}
              value={digit}
              onChange={(event) => {
                const text = event.target.value;
                if (text.length > 1) return fill(index, text);
                if (/^\d?$/.test(text)) {
                  const next = [...cells];
                  next[index] = text;
                  commit(next);
                  if (text) focus(index + 1);
                }
              }}
              onKeyDown={(event) => onKeyDown(event, index)}
              onPaste={(event) => onPaste(event, index)}
              onFocus={(event) => event.target.select()}
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              pattern="[0-9]*"
              aria-label={`Digit ${index + 1} of ${length}`}
              // Boxes shrink together when a long code meets a narrow screen.
              className={`min-w-0 border-2 text-center text-xl font-semibold tabular-nums caret-transparent outline-none transition-[border-color,transform,box-shadow] duration-200 focus:shadow-[0_0_0_4px_var(--otp-ring)] motion-reduce:transition-none ${
                digit ? "scale-105" : "scale-100"
              }`}
              style={
                {
                  width: boxSize,
                  aspectRatio: "1 / 1.15",
                  borderRadius,
                  color: textColor,
                  backgroundColor,
                  borderColor: complete ? successColor : digit ? accentColor : borderColor,
                  "--otp-ring": `color-mix(in srgb, ${complete ? successColor : accentColor} 22%, transparent)`,
                } as CSSProperties
              }
            />
          </Fragment>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">
        {complete ? "Code complete" : ""}
      </p>
    </fieldset>
  );
}
