"use client";

import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";

import { Field, looksLikeEmail } from "../../shared/parts/field";
import { Icon } from "../../shared/parts/icon";

/** A field is its label. End it with * to require it; "email", "phone" and "date" get the right keyboard. */
export type FormStep = { title: string; text: string; fields: string[] };

export type MultiStepFormConfig = {
  label: string;
  steps: FormStep[];
  showReview: boolean;
  submitLabel: string;
  successTitle: string;
  successText: string;
  width: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  onAccentColor: string;
  borderColor: string;
  errorColor: string;
  borderRadius: number;
};

export const multiStepFormDefaults: MultiStepFormConfig = {
  // @pui-defaults-start
  label: "Book a visit",
  steps: [
    { title: "About you", text: "So we know who to expect.", fields: ["Full name*", "Email*", "Phone"] },
    { title: "Your visit", text: "Pick a day that suits you. We'll confirm the time.", fields: ["Preferred date*", "Number of people"] },
    { title: "Anything else?", text: "Access needs, allergies or questions.", fields: ["Notes"] },
  ],
  showReview: true,
  submitLabel: "Send request",
  successTitle: "Request sent",
  successText: "We'll email you within a day.",
  width: 520,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  onAccentColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  errorColor: "#B91C1C",
  borderRadius: 16,
  // @pui-defaults-end
};

type MultiStepFormProps = Partial<MultiStepFormConfig> &
  Omit<ComponentPropsWithoutRef<"section">, "onSubmit"> & {
    /** Every answer, by label. If it throws, people stay on the last step and can try again. */
    onSubmit?: (answers: Record<string, string>) => void | Promise<void>;
  };

function describeField(raw: string) {
  const required = raw.trim().endsWith("*");
  const label = raw.trim().replace(/\s*\*$/, "");
  const type = /e-?mail/i.test(label) ? "email" : /phone|mobile/i.test(label) ? "tel" : /\bdate\b/i.test(label) ? "date" : "text";
  const autoComplete = type === "email" ? "email" : type === "tel" ? "tel" : /^(full |your )?name$/i.test(label) ? "name" : undefined;
  return { label, required, type, autoComplete, rows: /notes|message|details|comments/i.test(label) ? 4 : undefined };
}

/**
 * A long form in short steps. Each step is checked before the next opens,
 * going back never loses an answer, and moving puts focus on the new step's
 * title so everyone knows where they are. Ends with a page to check it all.
 */
export function MultiStepForm({
  label = multiStepFormDefaults.label,
  steps = multiStepFormDefaults.steps,
  showReview = multiStepFormDefaults.showReview,
  submitLabel = multiStepFormDefaults.submitLabel,
  successTitle = multiStepFormDefaults.successTitle,
  successText = multiStepFormDefaults.successText,
  width = multiStepFormDefaults.width,
  surfaceColor = multiStepFormDefaults.surfaceColor,
  textColor = multiStepFormDefaults.textColor,
  mutedColor = multiStepFormDefaults.mutedColor,
  accentColor = multiStepFormDefaults.accentColor,
  onAccentColor = multiStepFormDefaults.onAccentColor,
  borderColor = multiStepFormDefaults.borderColor,
  errorColor = multiStepFormDefaults.errorColor,
  borderRadius = multiStepFormDefaults.borderRadius,
  onSubmit,
  className = "",
  style,
  ...props
}: MultiStepFormProps) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const [at, setAt] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  const parsed = steps.map((step, stepIndex) => ({
    ...step,
    fields: step.fields.map((raw, index) => ({ ...describeField(raw), name: `s${stepIndex}f${index}` })),
  }));
  const count = steps.length + (showReview ? 1 : 0);
  const current = Math.min(at, count - 1);
  const review = current === steps.length;
  const last = current === count - 1;
  const colors = { backgroundColor: surfaceColor, textColor, mutedColor, accentColor, borderColor, errorColor };
  const control = Math.min(borderRadius, 12);

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    titleRef.current?.focus();
  }, [current, status]);

  function go(next: number) {
    moved.current = true;
    setErrors({});
    setStatus("idle");
    setAt(next);
  }

  async function next(event: FormEvent) {
    event.preventDefault();
    if (status === "sending") return;
    const form = formRef.current!;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const found: Record<string, string> = {};
    for (const field of parsed[current]?.fields ?? []) {
      const value = text(field.name);
      if (field.required && !value) found[field.name] = "Please fill this in.";
      else if (value && field.type === "email" && !looksLikeEmail(value)) found[field.name] = "That doesn't look like an email address.";
    }
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    const all = Object.fromEntries(parsed.flatMap((step) => step.fields.map((field) => [field.label, text(field.name)])));
    setAnswers(all);
    if (!last) return go(current + 1);
    setStatus("sending");
    try {
      await onSubmit?.(all);
      moved.current = true;
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  }

  const title = status === "sent" ? successTitle : review ? "Check your answers" : parsed[current].title;
  const text = status === "sent" ? successText : review ? "Go back to change anything." : parsed[current].text;
  const button =
    "min-h-11 cursor-pointer px-5 text-sm font-semibold transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:cursor-wait motion-reduce:transition-none";

  return (
    <section
      {...props}
      aria-label={label}
      className={`w-full border p-6 ${className}`}
      style={{ maxWidth: width, backgroundColor: surfaceColor, color: textColor, borderColor, borderRadius, ...style }}
    >
      {status !== "sent" && (
        <div className="mb-6">
          <p className="mb-2 flex justify-between gap-4 text-sm" style={{ color: mutedColor }}>
            <span>{label}</span>
            <span className="tabular-nums">
              Step {current + 1} of {count}
            </span>
          </p>
          <div aria-hidden="true" className="flex gap-1.5">
            {Array.from({ length: count }, (_, index) => (
              <span key={index} className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: borderColor }}>
                <span
                  className={`block h-full origin-left rounded-full transition-transform duration-300 motion-reduce:transition-none ${index <= current ? "" : "scale-x-0"}`}
                  style={{ backgroundColor: accentColor }}
                />
              </span>
            ))}
          </div>
        </div>
      )}
      {status === "sent" && (
        <span className="mb-3 block" style={{ color: accentColor }}>
          <Icon d="M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4 12 14.01l-3-3" className="size-8" />
        </span>
      )}
      <h2 ref={titleRef} tabIndex={-1} className="text-xl font-semibold tracking-tight outline-none">
        {title}
      </h2>
      {text && (
        <p className="mt-1 text-sm text-pretty" style={{ color: mutedColor }}>
          {text}
        </p>
      )}

      {status !== "sent" && (
        <form ref={formRef} noValidate onSubmit={next} aria-label={label} className="mt-6">
          {/* Every step stays in the form, hidden, so nothing typed is ever lost. */}
          {parsed.map((step, index) => (
            <div key={index} hidden={index !== current} className={index === current ? "flex flex-col gap-5" : ""}>
              {step.fields.map((field) => (
                <Field
                  key={field.name}
                  id={`${id}-${field.name}`}
                  name={field.name}
                  label={field.label}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  rows={field.rows}
                  optional={!field.required}
                  error={errors[field.name]}
                  colors={colors}
                  radius={control}
                />
              ))}
            </div>
          ))}
          {review && (
            <div className="flex flex-col gap-4">
              {parsed.map((step, index) => (
                <div key={index} className="border-t pt-4" style={{ borderColor }}>
                  <div className="mb-2 flex items-baseline justify-between gap-4">
                    <h3 className="text-sm font-semibold">{step.title}</h3>
                    <button
                      type="button"
                      onClick={() => go(index)}
                      className="min-h-6 cursor-pointer rounded-sm text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
                      style={{ color: accentColor, outlineColor: accentColor }}
                    >
                      Change <span className="sr-only">{step.title}</span>
                    </button>
                  </div>
                  <dl className="grid gap-1.5 text-sm">
                    {step.fields.map((field) => (
                      <div key={field.name} className="grid grid-cols-[2fr_3fr] gap-4">
                        <dt style={{ color: mutedColor }}>{field.label}</dt>
                        <dd className="m-0 break-words whitespace-pre-line">{answers[field.label] || "Not answered"}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          )}
          <p role="alert" className="mt-4 text-sm empty:hidden" style={{ color: errorColor }}>
            {status === "failed" && "That didn't send. Your answers are still here, so try again."}
          </p>
          <div className="mt-6 flex flex-row-reverse justify-between gap-3">
            <button
              type="submit"
              aria-disabled={status === "sending" || undefined}
              className={button}
              style={{ backgroundColor: accentColor, color: onAccentColor, borderRadius: control, outlineColor: accentColor }}
            >
              {status === "sending" ? "Sending…" : last ? submitLabel : "Continue"}
            </button>
            {current > 0 && (
              <button
                type="button"
                onClick={() => go(current - 1)}
                className={`${button} border`}
                style={{ borderColor, borderRadius: control, outlineColor: accentColor }}
              >
                Back
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}
