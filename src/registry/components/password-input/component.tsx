"use client";

import { useId, useState, type ComponentPropsWithoutRef, type CSSProperties } from "react";

export type PasswordInputConfig = {
  label: string;
  minLength: number;
  showToggle: boolean;
  showMeter: boolean;
  showRules: boolean;
  textColor: string;
  labelColor: string;
  backgroundColor: string;
  borderColor: string;
  accentColor: string;
  weakColor: string;
  fairColor: string;
  strongColor: string;
  borderRadius: number;
  width: number;
};

export const passwordInputDefaults: PasswordInputConfig = {
  // @pui-defaults-start
  label: "Password",
  minLength: 8,
  showToggle: true,
  showMeter: true,
  showRules: true,
  textColor: "#0C0A09",
  labelColor: "#44403C",
  backgroundColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  accentColor: "#7C3AED",
  weakColor: "#DC2626",
  fairColor: "#B45309",
  strongColor: "#15803D",
  borderRadius: 10,
  width: 340,
  // @pui-defaults-end
};

type PasswordInputProps = Partial<PasswordInputConfig> &
  Omit<ComponentPropsWithoutRef<"input">, "type" | "minLength">;

const LEVELS = ["Too weak", "Weak", "Fair", "Good", "Strong"];

/** Checks password rules and scores them from 0 (too weak) to 4 (strong). */
export function scorePassword(password: string, minLength: number) {
  const rules = [
    { label: `At least ${minLength} characters`, met: password.length >= minLength },
    { label: "Upper and lowercase letters", met: /[a-z]/.test(password) && /[A-Z]/.test(password) },
    { label: "A number", met: /\d/.test(password) },
    { label: "A symbol", met: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = password.length === 0 ? 0 : rules.filter((rule) => rule.met).length;
  return { rules, score };
}

export function PasswordInput({
  label = passwordInputDefaults.label,
  minLength = passwordInputDefaults.minLength,
  showToggle = passwordInputDefaults.showToggle,
  showMeter = passwordInputDefaults.showMeter,
  showRules = passwordInputDefaults.showRules,
  textColor = passwordInputDefaults.textColor,
  labelColor = passwordInputDefaults.labelColor,
  backgroundColor = passwordInputDefaults.backgroundColor,
  borderColor = passwordInputDefaults.borderColor,
  accentColor = passwordInputDefaults.accentColor,
  weakColor = passwordInputDefaults.weakColor,
  fairColor = passwordInputDefaults.fairColor,
  strongColor = passwordInputDefaults.strongColor,
  borderRadius = passwordInputDefaults.borderRadius,
  width = passwordInputDefaults.width,
  id,
  value,
  defaultValue,
  onChange,
  className = "",
  style,
  ...props
}: PasswordInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [internal, setInternal] = useState(String(defaultValue ?? ""));
  const [visible, setVisible] = useState(false);
  const password = value !== undefined ? String(value) : internal;

  const { rules, score } = scorePassword(password, minLength);
  const color = score <= 1 ? weakColor : score <= 2 ? fairColor : strongColor;
  const describedBy = [showMeter && `${inputId}-strength`, showRules && `${inputId}-rules`]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className={`w-full space-y-2 ${className}`} style={{ maxWidth: width, ...style }}>
      <label htmlFor={inputId} className="block text-sm font-medium" style={{ color: labelColor }}>
        {label}
      </label>

      <div
        className="flex items-center border transition-shadow focus-within:shadow-[0_0_0_3px_var(--pw-ring)]"
        style={
          {
            backgroundColor,
            borderColor,
            borderRadius,
            "--pw-ring": `color-mix(in srgb, ${accentColor} 25%, transparent)`,
          } as CSSProperties
        }
      >
        <input
          {...props}
          id={inputId}
          type={visible ? "text" : "password"}
          value={password}
          onChange={(event) => {
            if (value === undefined) setInternal(event.target.value);
            onChange?.(event);
          }}
          autoComplete="new-password"
          aria-describedby={describedBy}
          className="h-11 min-w-0 flex-1 bg-transparent px-3.5 text-[15px] outline-none"
          style={{ color: textColor }}
        />
        {showToggle && (
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-pressed={visible}
            aria-label="Show password"
            className="mr-1.5 grid size-8 shrink-0 cursor-pointer place-items-center rounded-md transition-colors hover:bg-black/5 focus-visible:outline-2"
            style={{ color: labelColor, outlineColor: accentColor }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {visible ? (
                <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A9.8 9.8 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
              ) : (
                <>
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                </>
              )}
            </svg>
          </button>
        )}
      </div>

      {showMeter && (
        <div className="space-y-1">
          <div aria-hidden="true" className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className="h-1.5 rounded-full transition-colors duration-300 motion-reduce:transition-none"
                style={{ backgroundColor: score >= step ? color : borderColor }}
              />
            ))}
          </div>
          <p id={`${inputId}-strength`} aria-live="polite" className="text-xs font-medium" style={{ color: password ? color : labelColor }}>
            {password ? `Strength: ${LEVELS[score]}` : "Strength: enter a password"}
          </p>
        </div>
      )}

      {showRules && (
        <ul id={`${inputId}-rules`} className="space-y-1 text-xs">
          {rules.map((rule) => (
            <li key={rule.label} className="flex items-center gap-2" style={{ color: rule.met ? strongColor : labelColor }}>
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {rule.met ? <path d="m3.5 8.5 3 3 6-7" /> : <circle cx="8" cy="8" r="2" fill="currentColor" stroke="none" />}
              </svg>
              {rule.label}
              <span className="sr-only">{rule.met ? "(met)" : "(not met)"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
