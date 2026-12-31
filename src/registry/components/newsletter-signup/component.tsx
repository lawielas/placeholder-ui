"use client";

import { useId, useRef, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";

import { BlockShell, SectionHeader, type BlockHeadingLevel } from "../../shared/parts/block-layout";
import { looksLikeEmail } from "../../shared/parts/field";
import { Icon } from "../../shared/parts/icon";

export type NewsletterSignupConfig = {
  title: string;
  subtitle: string;
  placeholder: string;
  buttonLabel: string;
  note: string;
  successText: string;
  layout: "centered" | "split" | "card";
  headingLevel: BlockHeadingLevel;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  accentTextColor: string;
  borderColor: string;
  errorColor: string;
  borderRadius: number;
};

export const newsletterSignupDefaults: NewsletterSignupConfig = {
  // @pui-defaults-start
  title: "One good email a month",
  subtitle: "What we shipped, what we learned and one thing worth reading.",
  placeholder: "you@example.com",
  buttonLabel: "Subscribe",
  note: "No spam. Unsubscribe with one click.",
  successText: "You're in. Check your inbox to confirm.",
  layout: "centered",
  headingLevel: "h2",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#BE123C",
  accentTextColor: "#FFFFFF",
  borderColor: "#E7E5E4",
  errorColor: "#B91C1C",
  borderRadius: 12,
  // @pui-defaults-end
};

type NewsletterSignupProps = Partial<NewsletterSignupConfig> &
  Omit<ComponentPropsWithoutRef<"section">, "onSubmit"> & {
    /** Save the address. If it throws, people are asked to try again. */
    onSubmit?: (email: string) => void | Promise<void>;
  };

/** A newsletter signup: one labelled email field, clear errors, and a result that's announced. */
export function NewsletterSignup({
  title = newsletterSignupDefaults.title,
  subtitle = newsletterSignupDefaults.subtitle,
  placeholder = newsletterSignupDefaults.placeholder,
  buttonLabel = newsletterSignupDefaults.buttonLabel,
  note = newsletterSignupDefaults.note,
  successText = newsletterSignupDefaults.successText,
  layout = newsletterSignupDefaults.layout,
  headingLevel = newsletterSignupDefaults.headingLevel,
  backgroundColor = newsletterSignupDefaults.backgroundColor,
  textColor = newsletterSignupDefaults.textColor,
  mutedColor = newsletterSignupDefaults.mutedColor,
  accentColor = newsletterSignupDefaults.accentColor,
  accentTextColor = newsletterSignupDefaults.accentTextColor,
  borderColor = newsletterSignupDefaults.borderColor,
  errorColor = newsletterSignupDefaults.errorColor,
  borderRadius = newsletterSignupDefaults.borderRadius,
  onSubmit,
  ...props
}: NewsletterSignupProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const centered = layout === "centered";
  const control = Math.min(borderRadius, 14);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const email = inputRef.current?.value.trim() ?? "";
    if (!looksLikeEmail(email)) {
      setStatus("idle");
      setError(email ? "That doesn't look like an email address." : "Enter your email address.");
      inputRef.current?.focus();
      return;
    }
    setError("");
    setStatus("sending");
    try {
      await onSubmit?.(email);
      setStatus("done");
    } catch {
      setStatus("idle");
      setError("That didn't work. Please try again.");
    }
  }

  return (
    <BlockShell {...props} backgroundColor={backgroundColor} textColor={textColor}>
      <div
        className={`grid gap-8 ${centered ? "justify-items-center text-center" : "items-center @4xl:grid-cols-2 @4xl:gap-16"} ${layout === "card" ? "border p-6 @xl:p-10" : ""}`}
        style={
          layout === "card"
            ? { borderColor, borderRadius: borderRadius + 8, backgroundColor: `color-mix(in srgb, ${accentColor} 6%, ${backgroundColor})` }
            : undefined
        }
      >
        <SectionHeader
          level={headingLevel}
          title={title}
          subtitle={subtitle}
          mutedColor={layout === "card" ? textColor : mutedColor}
          align={centered ? "center" : "start"}
        />
        <form noValidate onSubmit={submit} aria-label={title} className="w-full max-w-lg text-left">
          <label htmlFor={`${id}-email`} className="text-sm font-medium">
            Email
          </label>
          <div className="mt-1.5 flex flex-col gap-2.5 @md:flex-row">
            <input
              ref={inputRef}
              id={`${id}-email`}
              name="email"
              type="email"
              autoComplete="email"
              placeholder={placeholder}
              aria-required
              aria-invalid={error ? true : undefined}
              aria-describedby={`${id}-help`}
              className="min-h-12 min-w-0 flex-1 border px-4 text-base placeholder:text-[inherit] placeholder:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-1"
              style={{
                borderColor: error ? errorColor : borderColor,
                borderRadius: control,
                backgroundColor,
                color: textColor,
                outlineColor: accentColor,
              }}
            />
            <button
              type="submit"
              aria-disabled={status === "sending" || undefined}
              className="min-h-12 cursor-pointer px-6 text-base font-semibold transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:cursor-wait motion-reduce:transition-none"
              style={{ backgroundColor: accentColor, color: accentTextColor, borderRadius: control, outlineColor: accentColor }}
            >
              {status === "sending" ? "One moment…" : buttonLabel}
            </button>
          </div>
          {/* One line for the note, the error or the result, so nothing jumps. */}
          <p
            id={`${id}-help`}
            role="status"
            className="mt-2.5 flex min-h-5 items-center gap-1.5 text-sm"
            style={{ color: error ? errorColor : textColor }}
          >
            {status === "done" && !error && (
              <span style={{ color: accentColor }}>
                <Icon d="M20 6 9 17l-5-5" className="size-4" />
              </span>
            )}
            {error || (status === "done" ? successText : note)}
          </p>
        </form>
      </div>
    </BlockShell>
  );
}
