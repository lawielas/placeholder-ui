"use client";

import { useId, useState, type ComponentPropsWithoutRef, type CSSProperties } from "react";

import { Icon } from "../../shared/parts/icon";

export type PhoneInputConfig = {
  label: string;
  hint: string;
  country: string;
  width: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  errorColor: string;
  borderRadius: number;
};

export const phoneInputDefaults: PhoneInputConfig = {
  // @pui-defaults-start
  label: "Phone number",
  hint: "Only used if there's a problem with your order.",
  country: "NO",
  width: 360,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#4338CA",
  borderColor: "#D6D3D1",
  errorColor: "#B91C1C",
  borderRadius: 12,
  // @pui-defaults-end
};

/** `phone` is the full number to store and dial, like "+4722334455"; null until it's complete. */
export type PhoneValue = { country: string; national: string; phone: string | null };

type PhoneInputProps = Partial<PhoneInputConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "onChange"> & {
    onChange?: (value: PhoneValue) => void;
    /** Submits the full number (+4722334455) with a form. */
    name?: string;
  };

/**
 * Code, name, dial code, shortest and longest number, how digits are grouped,
 * and whether people write a leading 0 that isn't dialed from abroad.
 * Lengths catch typos; only a code sent to the phone proves it works.
 */
const COUNTRIES: [code: string, name: string, dial: string, min: number, max: number, groups: number[], trunk: boolean][] = [
  ["AU", "Australia", "61", 9, 9, [3, 3, 3], true],
  ["AT", "Austria", "43", 7, 13, [3, 3, 4], true],
  ["BE", "Belgium", "32", 8, 9, [3, 2, 2, 2], true],
  ["BR", "Brazil", "55", 10, 11, [2, 5, 4], false],
  ["CA", "Canada", "1", 10, 10, [3, 3, 4], false],
  ["DK", "Denmark", "45", 8, 8, [2, 2, 2, 2], false],
  ["FI", "Finland", "358", 6, 11, [2, 3, 4], true],
  ["FR", "France", "33", 9, 9, [1, 2, 2, 2, 2], true],
  ["DE", "Germany", "49", 7, 11, [3, 4, 4], true],
  ["IN", "India", "91", 10, 10, [5, 5], false],
  ["IE", "Ireland", "353", 7, 9, [2, 3, 4], true],
  ["IT", "Italy", "39", 6, 11, [3, 3, 4], false],
  ["JP", "Japan", "81", 9, 10, [2, 4, 4], true],
  ["KE", "Kenya", "254", 9, 9, [3, 3, 3], true],
  ["MX", "Mexico", "52", 10, 10, [2, 4, 4], false],
  ["NL", "Netherlands", "31", 9, 9, [1, 4, 4], true],
  ["NZ", "New Zealand", "64", 8, 10, [2, 3, 4], true],
  ["NG", "Nigeria", "234", 8, 10, [3, 3, 4], true],
  ["NO", "Norway", "47", 8, 8, [2, 2, 2, 2], false],
  ["PH", "Philippines", "63", 8, 10, [3, 3, 4], true],
  ["PL", "Poland", "48", 9, 9, [3, 3, 3], false],
  ["PT", "Portugal", "351", 9, 9, [3, 3, 3], false],
  ["SG", "Singapore", "65", 8, 8, [4, 4], false],
  ["ZA", "South Africa", "27", 9, 9, [2, 3, 4], true],
  ["ES", "Spain", "34", 9, 9, [3, 3, 3], false],
  ["SE", "Sweden", "46", 7, 10, [2, 3, 4], true],
  ["CH", "Switzerland", "41", 9, 9, [2, 3, 2, 2], true],
  ["GB", "United Kingdom", "44", 9, 10, [4, 3, 3], true],
  ["US", "United States", "1", 10, 10, [3, 3, 4], false],
];

const find = (code: string) => COUNTRIES.find((item) => item[0] === code) ?? COUNTRIES[0];

/** "22334455" → "22 33 44 55"; digits past the last group stay with it. */
function group(digits: string, sizes: number[]) {
  const parts: string[] = [];
  let from = 0;
  sizes.forEach((size, index) => {
    const part = digits.slice(from, index === sizes.length - 1 ? undefined : from + size);
    if (part) parts.push(part);
    from += size;
  });
  return parts.join(" ");
}

/**
 * A phone number with its country. Paste a full number, "+44 20 7946 0000",
 * and the country follows. The digits are only regrouped when you leave the
 * field, so the cursor never jumps, and a wrong length is explained then too.
 */
export function PhoneInput({
  label = phoneInputDefaults.label,
  hint = phoneInputDefaults.hint,
  country = phoneInputDefaults.country,
  width = phoneInputDefaults.width,
  surfaceColor = phoneInputDefaults.surfaceColor,
  textColor = phoneInputDefaults.textColor,
  mutedColor = phoneInputDefaults.mutedColor,
  accentColor = phoneInputDefaults.accentColor,
  borderColor = phoneInputDefaults.borderColor,
  errorColor = phoneInputDefaults.errorColor,
  borderRadius = phoneInputDefaults.borderRadius,
  onChange,
  name,
  className = "",
  style,
  ...props
}: PhoneInputProps) {
  const id = useId();
  const [picked, setPicked] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [touched, setTouched] = useState(false);

  const [code, countryName, dial, min, max, groups, trunk] = find(picked ?? country);
  const digitsOf = (value: string, dropZero: boolean) => {
    const digits = value.replace(/\D/g, "");
    return dropZero ? digits.replace(/^0/, "") : digits;
  };
  const national = digitsOf(text, trunk);
  const complete = national.length >= min && national.length <= max;
  const problem =
    !touched || !text.trim() || complete
      ? ""
      : /[^\d\s()+./-]/.test(text)
        ? "Use digits only."
        : national.length < min
          ? `That's too short for ${countryName}.`
          : `That's too long for ${countryName}.`;

  function report(nextCode: string, nextText: string) {
    const [, , nextDial, shortest, longest, , dropZero] = find(nextCode);
    const digits = digitsOf(nextText, dropZero);
    const fits = digits.length >= shortest && digits.length <= longest;
    onChange?.({ country: nextCode, national: digits, phone: fits ? `+${nextDial}${digits}` : null });
  }

  function type(next: string) {
    // "+44…" or "0044…": take the country from the number itself.
    const international = /^\s*(?:\+|00)/.test(next) ? next.replace(/^\s*(?:\+|00)/, "").replace(/\D/g, "") : "";
    const matches =
      international.length > 3
        ? COUNTRIES.filter((item) => international.startsWith(item[2])).sort((a, b) => b[2].length - a[2].length)
        : [];
    // Canada and the US share +1: keep the one that's already chosen.
    const match = matches.find((item) => item[0] === code) ?? matches[0];
    const nextCode = match?.[0] ?? code;
    const nextText = match ? group(international.slice(match[2].length), match[5]) : next;
    if (match) setPicked(nextCode);
    setText(nextText);
    report(nextCode, nextText);
  }

  return (
    <div
      {...props}
      className={`w-full ${className}`}
      style={
        {
          maxWidth: width,
          "--pi-accent": accentColor,
          "--pi-soft": `color-mix(in srgb, ${accentColor} 10%, ${surfaceColor})`,
          ...style,
        } as CSSProperties
      }
    >
      <label htmlFor={`${id}-input`} className="mb-1.5 block text-sm font-medium" style={{ color: mutedColor }}>
        {label}
      </label>
      <div
        className="flex h-11 border text-sm has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-1 has-[input:focus-visible]:outline-[var(--pi-accent)]"
        style={{ backgroundColor: surfaceColor, color: textColor, borderColor: problem ? errorColor : borderColor, borderRadius }}
      >
        {/* A real select under a short label: phones open their own picker. */}
        <span
          className="relative flex shrink-0 items-center gap-1.5 border-r pr-2.5 pl-3.5 font-medium hover:bg-[var(--pi-soft)] has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-[var(--pi-accent)]"
          style={{ borderColor, borderRadius: `${borderRadius}px 0 0 ${borderRadius}px` }}
        >
          <span aria-hidden="true">{code}</span>
          <span aria-hidden="true" className="tabular-nums" style={{ color: mutedColor }}>
            +{dial}
          </span>
          <Icon d="m6 9 6 6 6-6" className="size-3.5" />
          <select
            aria-label="Country"
            autoComplete="tel-country-code"
            value={code}
            onChange={(event) => {
              setPicked(event.target.value);
              report(event.target.value, text);
            }}
            className="absolute inset-0 w-full cursor-pointer opacity-0"
            style={{ backgroundColor: surfaceColor, color: textColor }}
          >
            {COUNTRIES.map(([value, country, prefix]) => (
              <option key={value} value={value}>
                {country} (+{prefix})
              </option>
            ))}
          </select>
        </span>
        <input
          id={`${id}-input`}
          type="tel"
          autoComplete="tel-national"
          value={text}
          onChange={(event) => type(event.target.value)}
          onFocus={() => setTouched(false)}
          onBlur={() => {
            setTouched(true);
            if (complete) setText((trunk && /^\s*\(?0/.test(text) ? "0" : "") + group(national, groups));
          }}
          aria-invalid={problem ? true : undefined}
          aria-describedby={problem || hint ? `${id}-help` : undefined}
          className="min-w-0 flex-1 bg-transparent px-3.5 tabular-nums outline-none"
        />
      </div>
      {(problem || hint) && (
        <p id={`${id}-help`} role="status" className="mt-1.5 text-sm" style={{ color: problem ? errorColor : mutedColor }}>
          {problem || hint}
        </p>
      )}
      {name && <input type="hidden" name={name} value={complete ? `+${dial}${national}` : ""} />}
    </div>
  );
}
