"use client";

import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";

import { BlockShell, SectionHeader, type BlockHeadingLevel } from "../../shared/parts/block-layout";
import { Field, looksLikeEmail } from "../../shared/parts/field";
import { Icon } from "../../shared/parts/icon";
import { safeHref } from "../../shared/parts/safe-href";

export type ContactDetail = { icon: string; label: string; value: string; href: string };
export type ContactMessage = { name: string; email: string; topic: string; message: string };

export type ContactFormConfig = {
  title: string;
  subtitle: string;
  details: ContactDetail[];
  topics: string[];
  buttonLabel: string;
  successTitle: string;
  successText: string;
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

export const contactFormDefaults: ContactFormConfig = {
  // @pui-defaults-start
  title: "Talk to us",
  subtitle: "Questions, ideas or something broken: write to us and a person will answer.",
  details: [
    {
      icon: "M22 7l-8.991 5.727a2 2 0 0 1-2.009 0L2 7M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
      label: "Email",
      value: "hello@example.com",
      href: "mailto:hello@example.com",
    },
    {
      icon: "M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM12 6v6l4 2",
      label: "Hours",
      value: "Monday to Friday, 9 to 17 CET",
      href: "",
    },
  ],
  topics: ["A question", "Something's broken", "Working together"],
  buttonLabel: "Send message",
  successTitle: "Thanks, we've got it",
  successText: "We usually answer within one working day.",
  headingLevel: "h2",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#0F766E",
  accentTextColor: "#FFFFFF",
  borderColor: "#E7E5E4",
  errorColor: "#B91C1C",
  borderRadius: 12,
  // @pui-defaults-end
};

type ContactFormProps = Partial<ContactFormConfig> &
  Omit<ComponentPropsWithoutRef<"section">, "onSubmit"> & {
    /** Send the message. While it runs the button waits; if it throws, people can try again. */
    onSubmit?: (message: ContactMessage) => void | Promise<void>;
  };

type Errors = Partial<Record<keyof ContactMessage, string>>;

/**
 * A contact form beside the other ways to reach you. Sending with something
 * missing says what, next to the field, and moves focus to the first one.
 * What people typed stays put if sending fails.
 */
export function ContactForm({
  title = contactFormDefaults.title,
  subtitle = contactFormDefaults.subtitle,
  details = contactFormDefaults.details,
  topics = contactFormDefaults.topics,
  buttonLabel = contactFormDefaults.buttonLabel,
  successTitle = contactFormDefaults.successTitle,
  successText = contactFormDefaults.successText,
  headingLevel = contactFormDefaults.headingLevel,
  backgroundColor = contactFormDefaults.backgroundColor,
  textColor = contactFormDefaults.textColor,
  mutedColor = contactFormDefaults.mutedColor,
  accentColor = contactFormDefaults.accentColor,
  accentTextColor = contactFormDefaults.accentTextColor,
  borderColor = contactFormDefaults.borderColor,
  errorColor = contactFormDefaults.errorColor,
  borderRadius = contactFormDefaults.borderRadius,
  onSubmit,
  ...props
}: ContactFormProps) {
  const id = useId();
  const doneRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const colors = { backgroundColor, textColor, mutedColor, accentColor, borderColor, errorColor };
  const control = Math.min(borderRadius, 12);

  // The form is gone once it's sent, so focus moves to what replaced it.
  useEffect(() => {
    if (status === "sent") doneRef.current?.focus();
  }, [status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (field: string) => String(data.get(field) ?? "").trim();
    const message: ContactMessage = { name: text("name"), email: text("email"), topic: text("topic"), message: text("message") };
    const next: Errors = {};
    if (!message.name) next.name = "Tell us your name.";
    if (!looksLikeEmail(message.email))
      next.email = message.email ? "That doesn't look like an email address." : "We need an address to answer to.";
    if (!message.message) next.message = "Write a few words.";
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      setStatus("idle");
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setStatus("sending");
    try {
      await onSubmit?.(message);
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <BlockShell
      {...props}
      backgroundColor={backgroundColor}
      textColor={textColor}
      inner="grid gap-12 @4xl:grid-cols-[1fr_1.2fr] @4xl:gap-16"
    >
      <div className="flex flex-col gap-8">
        <SectionHeader level={headingLevel} title={title} subtitle={subtitle} mutedColor={mutedColor} />
        <dl className="flex flex-col gap-5">
          {details.map((detail, index) => (
            <div key={`${detail.label}-${index}`} className="grid grid-cols-[auto_1fr] gap-x-4">
              <dt className="col-start-2 text-sm" style={{ color: mutedColor }}>
                {detail.label}
              </dt>
              <dd className="col-start-2 m-0 font-medium">
                {detail.href ? (
                  <a
                    href={safeHref(detail.href)}
                    className="rounded-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{ outlineColor: accentColor }}
                  >
                    {detail.value}
                  </a>
                ) : (
                  detail.value
                )}
              </dd>
              <dd
                aria-hidden="true"
                className="col-start-1 row-span-2 row-start-1 m-0 grid size-11 place-items-center border"
                style={{ borderColor, borderRadius: control, color: accentColor }}
              >
                <Icon d={detail.icon} />
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {status === "sent" ? (
        <div
          ref={doneRef}
          tabIndex={-1}
          className="flex flex-col items-start justify-center gap-2 border p-8 outline-none"
          style={{ borderColor, borderRadius }}
        >
          <span style={{ color: accentColor }}>
            <Icon d="M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4 12 14.01l-3-3" className="size-8" />
          </span>
          <p className="text-xl font-semibold">{successTitle}</p>
          {successText && <p style={{ color: mutedColor }}>{successText}</p>}
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="mt-3 min-h-11 cursor-pointer rounded-sm text-sm font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ color: accentColor, outlineColor: accentColor }}
          >
            Send another
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={submit} aria-label={title} className="grid content-start gap-5 @xl:grid-cols-2">
          <Field id={`${id}-name`} name="name" label="Name" autoComplete="name" error={errors.name} colors={colors} radius={control} />
          <Field
            id={`${id}-email`}
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email}
            colors={colors}
            radius={control}
          />
          {topics.length > 0 && (
            <Field
              id={`${id}-topic`}
              name="topic"
              label="What's it about?"
              options={topics}
              colors={colors}
              radius={control}
              className="@xl:col-span-2"
            />
          )}
          <Field
            id={`${id}-message`}
            name="message"
            label="Message"
            rows={5}
            error={errors.message}
            colors={colors}
            radius={control}
            className="@xl:col-span-2"
          />
          <div className="flex flex-wrap items-center gap-4 @xl:col-span-2">
            <button
              type="submit"
              aria-disabled={status === "sending" || undefined}
              className="min-h-11 cursor-pointer px-5 text-base font-semibold transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:cursor-wait motion-reduce:transition-none"
              style={{ backgroundColor: accentColor, color: accentTextColor, borderRadius: control, outlineColor: accentColor }}
            >
              {status === "sending" ? "Sending…" : buttonLabel}
            </button>
            <p role="status" className="text-sm" style={{ color: errorColor }}>
              {status === "failed" && "That didn't send. Your message is still here, so try again."}
            </p>
          </div>
        </form>
      )}
    </BlockShell>
  );
}
