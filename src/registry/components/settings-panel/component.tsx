"use client";

import { useId, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";

export type Notification = { label: string; hint: string; on: boolean };

export type SettingsPanelConfig = {
  title: string;
  description: string;
  name: string;
  email: string;
  bio: string;
  notifications: Notification[];
  showDangerZone: boolean;
  saveLabel: string;
  headingLevel: "h1" | "h2";
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  accentTextColor: string;
  borderColor: string;
  fieldBorderColor: string;
  dangerColor: string;
  borderRadius: number;
};

export const settingsPanelDefaults: SettingsPanelConfig = {
  // @pui-defaults-start
  title: "Settings",
  description: "Manage your profile and how we keep in touch.",
  name: "Ada Lovelace",
  email: "ada@example.com",
  bio: "Writing the first program, one note at a time.",
  notifications:
    [
    { label: "Product updates", hint: "News about features and improvements", on: true },
    { label: "Weekly summary", hint: "A digest of your team's activity every Monday", on: true },
    { label: "Mentions", hint: "When someone mentions you in a comment", on: true },
    { label: "Marketing emails", hint: "Tips, offers and event invitations", on: false },
  ],
  showDangerZone: true,
  saveLabel: "Save changes",
  headingLevel: "h2",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  accentTextColor: "#FFFFFF",
  borderColor: "#E7E5E4",
  fieldBorderColor: "#78716C",
  dangerColor: "#B91C1C",
  borderRadius: 12,
  // @pui-defaults-end
};

/** Switches with a label (unnamed ones are skipped). */
function parseNotifications(source: Notification[]) {
  return source.filter((item) => item.label.trim()).slice(0, 8);
}

type SettingsPanelProps = Partial<SettingsPanelConfig> & Omit<ComponentPropsWithoutRef<"section">, "onSubmit">;

/**
 * An account settings page: a profile form, notification switches and an
 * optional danger zone. Saving confirms with a polite status message. Wire
 * the form's submit handler to your API.
 */
export function SettingsPanel({
  title = settingsPanelDefaults.title,
  description = settingsPanelDefaults.description,
  name = settingsPanelDefaults.name,
  email = settingsPanelDefaults.email,
  bio = settingsPanelDefaults.bio,
  notifications = settingsPanelDefaults.notifications,
  showDangerZone = settingsPanelDefaults.showDangerZone,
  saveLabel = settingsPanelDefaults.saveLabel,
  headingLevel = settingsPanelDefaults.headingLevel,
  backgroundColor = settingsPanelDefaults.backgroundColor,
  textColor = settingsPanelDefaults.textColor,
  mutedColor = settingsPanelDefaults.mutedColor,
  accentColor = settingsPanelDefaults.accentColor,
  accentTextColor = settingsPanelDefaults.accentTextColor,
  borderColor = settingsPanelDefaults.borderColor,
  fieldBorderColor = settingsPanelDefaults.fieldBorderColor,
  dangerColor = settingsPanelDefaults.dangerColor,
  borderRadius = settingsPanelDefaults.borderRadius,
  className = "",
  style,
  ...props
}: SettingsPanelProps) {
  const id = useId();
  const Heading = headingLevel;
  const SectionHeading = headingLevel === "h1" ? "h2" : "h3";
  const items = parseNotifications(notifications);
  const [enabled, setEnabled] = useState(() => items.map((item) => item.on));
  const [status, setStatus] = useState("");

  const card = { borderColor, borderRadius };
  const field = "mt-1.5 block w-full border px-3 py-2 text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-1";
  // Field outlines need 3:1 against the background, so they get their own color.
  const fieldStyle = { borderColor: fieldBorderColor, borderRadius: Math.min(borderRadius, 10), backgroundColor, color: textColor, outlineColor: accentColor };

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Replace with a call to your API.
    setStatus("Changes saved.");
  }

  return (
    <section
      {...props}
      aria-labelledby={`${id}-title`}
      className={`@container w-full ${className}`}
      style={{ backgroundColor, color: textColor, ...style }}
    >
      <form onSubmit={save} onChange={() => setStatus("")} className="mx-auto flex max-w-3xl flex-col gap-6 px-5 py-10 @3xl:px-8 @3xl:py-14">
        <header className="flex flex-col gap-1">
          <Heading id={`${id}-title`} className="text-2xl font-semibold tracking-tight">
            {title}
          </Heading>
          {description && (
            <p className="text-sm" style={{ color: mutedColor }}>
              {description}
            </p>
          )}
        </header>

        <fieldset aria-labelledby={`${id}-profile`} className="m-0 grid gap-5 border p-5 @2xl:grid-cols-[12rem_1fr] @2xl:p-6" style={card}>
          <div>
            <SectionHeading id={`${id}-profile`} className="text-base font-semibold">Profile</SectionHeading>
            <p className="mt-1 text-sm" style={{ color: mutedColor }}>
              How others see you.
            </p>
          </div>
          <div className="grid gap-4">
            <div className="grid gap-4 @md:grid-cols-2">
              <label className="block text-sm font-medium">
                Name
                <input name="name" type="text" autoComplete="name" defaultValue={name} required className={field} style={fieldStyle} />
              </label>
              <label className="block text-sm font-medium">
                Email
                <input name="email" type="email" autoComplete="email" defaultValue={email} required className={field} style={fieldStyle} />
              </label>
            </div>
            <div>
              <label className="block text-sm font-medium">
                Bio
                <textarea name="bio" rows={3} defaultValue={bio} aria-describedby={`${id}-bio-hint`} className={`${field} resize-y`} style={fieldStyle} />
              </label>
              <p id={`${id}-bio-hint`} className="mt-1.5 text-xs" style={{ color: mutedColor }}>
                A sentence or two for your profile.
              </p>
            </div>
          </div>
        </fieldset>

        {items.length > 0 && (
          <fieldset aria-labelledby={`${id}-notifications`} className="m-0 grid gap-5 border p-5 @2xl:grid-cols-[12rem_1fr] @2xl:p-6" style={card}>
            <div>
              <SectionHeading id={`${id}-notifications`} className="text-base font-semibold">Notifications</SectionHeading>
              <p className="mt-1 text-sm" style={{ color: mutedColor }}>
                Choose what we email you about.
              </p>
            </div>
            <ul className="flex flex-col">
              {items.map((item, index) => {
                const on = enabled[index] ?? item.on;
                return (
                  <li key={`${item.label}-${index}`} className="flex items-center justify-between gap-4 border-b py-3 first:pt-0 last:border-b-0 last:pb-0" style={{ borderColor }}>
                    <span>
                      <span id={`${id}-n${index}`} className="block text-sm font-medium">
                        {item.label}
                      </span>
                      {item.hint && (
                        <span id={`${id}-n${index}-hint`} className="block text-sm" style={{ color: mutedColor }}>
                          {item.hint}
                        </span>
                      )}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      aria-labelledby={`${id}-n${index}`}
                      aria-describedby={item.hint ? `${id}-n${index}-hint` : undefined}
                      onClick={() => {
                        setEnabled((current) => items.map((entry, i) => (i === index ? !(current[i] ?? entry.on) : (current[i] ?? entry.on))));
                        setStatus("");
                      }}
                      className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
                      style={{ backgroundColor: on ? accentColor : borderColor, borderColor: on ? accentColor : mutedColor, outlineColor: accentColor }}
                    >
                      <span
                        className={`inline-block size-4.5 rounded-full shadow transition-transform motion-reduce:transition-none ${on ? "translate-x-5.5" : "translate-x-0.5"}`}
                        style={{ backgroundColor: on ? accentTextColor : backgroundColor }}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        )}

        {showDangerZone && (
          <div className="flex flex-wrap items-center justify-between gap-4 border p-5 @2xl:p-6" style={{ borderColor: dangerColor, borderRadius }}>
            <div>
              <SectionHeading className="text-base font-semibold" style={{ color: dangerColor }}>
                Delete account
              </SectionHeading>
              <p className="mt-1 text-sm" style={{ color: mutedColor }}>
                Permanently remove your account and all of its data.
              </p>
            </div>
            <button
              type="button"
              className="inline-flex min-h-10 items-center border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ borderColor: dangerColor, color: dangerColor, borderRadius: Math.min(borderRadius, 10), outlineColor: dangerColor, backgroundColor }}
            >
              Delete account…
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3">
          <p role="status" className="mr-auto text-sm font-medium" style={{ color: mutedColor }}>
            {status}
          </p>
          <button
            type="reset"
            onClick={() => {
              setEnabled(items.map((item) => item.on));
              setStatus("");
            }}
            className="inline-flex min-h-10 items-center border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ borderColor, borderRadius: Math.min(borderRadius, 10), color: textColor, outlineColor: accentColor, backgroundColor }}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex min-h-10 items-center px-4 text-sm font-semibold transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ backgroundColor: accentColor, color: accentTextColor, borderRadius: Math.min(borderRadius, 10), outlineColor: accentColor }}
          >
            {saveLabel}
          </button>
        </div>
      </form>
    </section>
  );
}
