"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type FormEvent,
  type ReactNode,
} from "react";

import { BrandMark } from "../../shared/parts/brand-mark";
import { safeHref } from "../../shared/parts/safe-href";

export type AuthMode = "signin" | "signup";

export type SignInFormConfig = {
  brandName: string;
  /** Your logo as an image URL or data URL; empty shows the sample mark. */
  logo: string;
  startWith: AuthMode;
  signInTitle: string;
  signInSubtitle: string;
  signInLabel: string;
  signUpTitle: string;
  signUpSubtitle: string;
  signUpLabel: string;
  showSwitch: boolean;
  showRemember: boolean;
  forgotHref: string;
  showSso: boolean;
  ssoLabel: string;
  minPasswordLength: number;
  headingLevel: "h1" | "h2";
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  accentTextColor: string;
  borderColor: string;
  errorColor: string;
  borderRadius: number;
};

export const signInFormDefaults: SignInFormConfig = {
  // @pui-defaults-start
  brandName: "Acme",
  logo: "",
  startWith: "signin",
  signInTitle: "Welcome back",
  signInSubtitle: "Sign in to continue to your workspace.",
  signInLabel: "Sign in",
  signUpTitle: "Create your account",
  signUpSubtitle: "Start building in less than a minute.",
  signUpLabel: "Create account",
  showSwitch: true,
  showRemember: true,
  forgotHref: "#",
  showSso: true,
  ssoLabel: "Continue with SSO",
  minPasswordLength: 8,
  headingLevel: "h1",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  accentTextColor: "#FFFFFF",
  borderColor: "#78716C",
  errorColor: "#B91C1C",
  borderRadius: 12,
  // @pui-defaults-end
};

export type AuthDetails = {
  mode: AuthMode;
  name: string;
  email: string;
  password: string;
  remember: boolean;
};

type Field = "name" | "email" | "password";
type Errors = Partial<Record<Field, string>>;

function validate(
  mode: AuthMode,
  details: AuthDetails,
  minLength: number,
): Errors {
  const errors: Errors = {};
  if (mode === "signup" && !details.name.trim())
    errors.name = "Enter your name.";
  if (!details.email.trim()) errors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim()))
    errors.email = "Enter an email address like name@example.com.";
  if (!details.password)
    errors.password =
      mode === "signup" ? "Choose a password." : "Enter your password.";
  else if (mode === "signup" && details.password.length < minLength)
    errors.password = `Use at least ${minLength} characters.`;
  return errors;
}

type SignInFormProps = Partial<SignInFormConfig> &
  Omit<ComponentPropsWithoutRef<"section">, "onSubmit"> & {
    /** Called with valid details. Return a promise to show the pending state until it settles. */
    onSubmit?: (details: AuthDetails) => void | Promise<void>;
  };

/**
 * One card for signing in and signing up. Switching animates the change
 * (fields slide open, the heading crossfades) unless reduced motion is on;
 * hidden fields are inert, so keyboards and screen readers skip them. Inline
 * errors move focus to the first field to fix. Wire `onSubmit` to your auth.
 */
export function SignInForm({
  brandName = signInFormDefaults.brandName,
  logo = signInFormDefaults.logo,
  startWith = signInFormDefaults.startWith,
  signInTitle = signInFormDefaults.signInTitle,
  signInSubtitle = signInFormDefaults.signInSubtitle,
  signInLabel = signInFormDefaults.signInLabel,
  signUpTitle = signInFormDefaults.signUpTitle,
  signUpSubtitle = signInFormDefaults.signUpSubtitle,
  signUpLabel = signInFormDefaults.signUpLabel,
  showSwitch = signInFormDefaults.showSwitch,
  showRemember = signInFormDefaults.showRemember,
  forgotHref = signInFormDefaults.forgotHref,
  showSso = signInFormDefaults.showSso,
  ssoLabel = signInFormDefaults.ssoLabel,
  minPasswordLength = signInFormDefaults.minPasswordLength,
  headingLevel: Heading = signInFormDefaults.headingLevel,
  backgroundColor = signInFormDefaults.backgroundColor,
  textColor = signInFormDefaults.textColor,
  mutedColor = signInFormDefaults.mutedColor,
  accentColor = signInFormDefaults.accentColor,
  accentTextColor = signInFormDefaults.accentTextColor,
  borderColor = signInFormDefaults.borderColor,
  errorColor = signInFormDefaults.errorColor,
  borderRadius = signInFormDefaults.borderRadius,
  onSubmit,
  className = "",
  style,
  ...props
}: SignInFormProps) {
  const id = useId();
  const [mode, setMode] = useState<AuthMode>(startWith);
  const [errors, setErrors] = useState<Errors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const refs = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
  };
  const headerRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // The studio can change where it starts.
  const [startedWith, setStartedWith] = useState(startWith);
  if (startWith !== startedWith) {
    setStartedWith(startWith);
    setMode(startWith);
  }

  const signUp = mode === "signup";
  const title = signUp ? signUpTitle : signInTitle;
  const subtitle = signUp ? signUpSubtitle : signInSubtitle;
  const control = Math.min(borderRadius, 10);

  // Slide the heading in from the side we're moving toward.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const header = headerRef.current;
    if (
      !header?.animate ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const from = signUp ? 16 : -16;
    const animation = header.animate(
      [
        { opacity: 0, transform: `translateX(${from}px)` },
        { opacity: 1, transform: "none" },
      ],
      { duration: 280, easing: "cubic-bezier(0.2, 0, 0, 1)" },
    );
    return () => animation.cancel();
  }, [signUp]);

  function switchTo(next: AuthMode) {
    if (next === mode) return;
    setMode(next);
    setErrors({});
    setShowPassword(false);
    setStatus(next === "signup" ? `${signUpTitle}.` : `${signInTitle}.`);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const details: AuthDetails = {
      mode,
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? "").trim(),
      password: String(data.get("password") ?? ""),
      remember: mode === "signin" && data.get("remember") === "on",
    };
    const next = validate(mode, details, minPasswordLength);
    setErrors(next);
    const first = (["name", "email", "password"] as const).find(
      (field) => next[field],
    );
    if (first) {
      setStatus("");
      return refs[first].current?.focus();
    }
    setStatus(signUp ? "Creating your account…" : "Signing you in…");
    setPending(true);
    try {
      await onSubmit?.(details);
    } finally {
      setPending(false);
    }
  }

  const fieldClass =
    "mt-1.5 block w-full border px-3 py-2.5 text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-1";
  const fieldStyle = (field: Field) => ({
    borderColor: errors[field] ? errorColor : borderColor,
    borderRadius: control,
    backgroundColor,
    color: textColor,
    outlineColor: accentColor,
  });
  const described = (...ids: (string | false | undefined)[]) =>
    ids.filter(Boolean).join(" ") || undefined;

  const errorText = (field: Field) =>
    errors[field] && (
      <p
        id={`${id}-${field}-error`}
        className="mt-1.5 flex items-center gap-1.5 text-sm"
        style={{ color: errorColor }}
      >
        <svg
          viewBox="0 0 20 20"
          width="16"
          height="16"
          aria-hidden="true"
          fill="currentColor"
          className="shrink-0"
        >
          <path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm-.9 4h1.8v5H9.1V6zm0 6.6h1.8v1.8H9.1v-1.8z" />
        </svg>
        {errors[field]}
      </p>
    );

  const textButton =
    "rounded-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2";

  return (
    <section
      {...props}
      aria-labelledby={`${id}-title`}
      className={`@container flex w-full items-center justify-center px-5 py-14 ${className}`}
      style={{ backgroundColor, color: textColor, ...style }}
    >
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2.5 text-base font-semibold">
          <BrandMark
            color={backgroundColor}
            src={logo}
            name={brandName}
            accentColor={accentColor}
            className="size-9"
          />
          {brandName}
        </div>

        {showSwitch && (
          <div
            role="group"
            aria-label="Account"
            className="relative mb-7 grid grid-cols-2 border p-1 text-sm font-semibold"
            style={{ borderColor, borderRadius: control + 4 }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-1 left-1 w-[calc(50%-4px)] transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none"
              style={{
                backgroundColor: accentColor,
                borderRadius: control,
                transform: signUp ? "translateX(100%)" : "none",
              }}
            />
            {(["signin", "signup"] as const).map((option) => {
              const active = option === mode;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => switchTo(option)}
                  className="relative z-10 min-h-10 px-3 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
                  style={{
                    color: active ? accentTextColor : mutedColor,
                    borderRadius: control,
                    outlineColor: accentColor,
                  }}
                >
                  {option === "signin" ? signInLabel : signUpLabel}
                </button>
              );
            })}
          </div>
        )}

        <div ref={headerRef} className="mb-7 text-center">
          <Heading
            id={`${id}-title`}
            className="text-2xl font-semibold tracking-tight"
          >
            {title}
          </Heading>
          {subtitle && (
            <p className="mt-2 text-sm" style={{ color: mutedColor }}>
              {subtitle}
            </p>
          )}
        </div>

        <form
          noValidate
          onSubmit={submit}
          aria-labelledby={`${id}-title`}
          className="flex flex-col"
        >
          <Reveal open={signUp}>
            <div className="pb-5">
              <label
                htmlFor={`${id}-name`}
                className="block text-sm font-medium"
              >
                Name
              </label>
              <input
                ref={refs.name}
                id={`${id}-name`}
                name="name"
                autoComplete="name"
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={described(errors.name && `${id}-name-error`)}
                className={fieldClass}
                style={fieldStyle("name")}
              />
              {errorText("name")}
            </div>
          </Reveal>

          <div className="pb-5">
            <label
              htmlFor={`${id}-email`}
              className="block text-sm font-medium"
            >
              Email
            </label>
            <input
              ref={refs.email}
              id={`${id}-email`}
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={described(errors.email && `${id}-email-error`)}
              className={fieldClass}
              style={fieldStyle("email")}
            />
            {errorText("email")}
          </div>

          <div className="pb-5">
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor={`${id}-password`}
                className="block text-sm font-medium"
              >
                Password
              </label>
              {!signUp && forgotHref && (
                <a
                  href={safeHref(forgotHref)}
                  className={`text-sm ${textButton}`}
                  style={{ color: accentColor, outlineColor: accentColor }}
                >
                  Forgot password?
                </a>
              )}
            </div>
            <div className="relative">
              <input
                ref={refs.password}
                id={`${id}-password`}
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={signUp ? "new-password" : "current-password"}
                aria-invalid={errors.password ? true : undefined}
                aria-describedby={described(
                  signUp && `${id}-password-hint`,
                  errors.password && `${id}-password-error`,
                )}
                className={`${fieldClass} pr-16`}
                style={fieldStyle("password")}
              />
              <button
                type="button"
                aria-controls={`${id}-password`}
                onClick={() => setShowPassword((shown) => !shown)}
                className="absolute top-1/2 right-1.5 mt-0.75 -translate-y-1/2 px-2 py-1 text-xs font-semibold focus-visible:outline-2"
                style={{
                  color: accentColor,
                  borderRadius: control,
                  outlineColor: accentColor,
                }}
              >
                {showPassword ? "Hide" : "Show"}{" "}
                <span className="sr-only">password</span>
              </button>
            </div>
            {signUp && !errors.password && (
              <p
                id={`${id}-password-hint`}
                className="mt-1.5 text-sm"
                style={{ color: mutedColor }}
              >
                At least {minPasswordLength} characters.
              </p>
            )}
            {errorText("password")}
          </div>

          {showRemember && (
            <Reveal open={!signUp}>
              <label className="flex items-center gap-2.5 pb-5 text-sm">
                <input
                  name="remember"
                  type="checkbox"
                  className="size-4"
                  style={{ accentColor }}
                />
                Keep me signed in
              </label>
            </Reveal>
          )}

          <button
            type="submit"
            aria-disabled={pending || undefined}
            className="inline-flex min-h-11 items-center justify-center px-5 text-sm font-semibold transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:opacity-70"
            style={{
              backgroundColor: accentColor,
              color: accentTextColor,
              borderRadius: control,
              outlineColor: accentColor,
            }}
          >
            {signUp ? signUpLabel : signInLabel}
          </button>

          <p
            role="status"
            className="mt-3 text-center text-sm empty:hidden"
            style={{ color: mutedColor }}
          >
            {status}
          </p>
        </form>

        {showSso && ssoLabel && (
          <>
            <div
              className="my-6 flex items-center gap-3 text-xs uppercase"
              style={{ color: mutedColor }}
            >
              <span
                aria-hidden="true"
                className="h-px flex-1"
                style={{ backgroundColor: borderColor }}
              />
              or
              <span
                aria-hidden="true"
                className="h-px flex-1"
                style={{ backgroundColor: borderColor }}
              />
            </div>
            <button
              type="button"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 border px-5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                borderColor,
                borderRadius: control,
                color: textColor,
                backgroundColor,
                outlineColor: accentColor,
              }}
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 7a3 3 0 1 1 3 3h-1l-2 2h-2v2h-2v2H8v-2.5l4.6-4.6A3 3 0 0 1 15 7z" />
              </svg>
              {ssoLabel}
            </button>
          </>
        )}

        <p className="mt-8 text-center text-sm" style={{ color: mutedColor }}>
          {signUp ? "Already have an account?" : "New here?"}{" "}
          <button
            type="button"
            onClick={() => switchTo(signUp ? "signin" : "signup")}
            className={textButton}
            style={{ color: accentColor, outlineColor: accentColor }}
          >
            {signUp ? signInLabel : signUpLabel}
          </button>
        </p>
      </div>
    </section>
  );
}

/**
 * Opens and closes its content by animating the row height (0fr ↔ 1fr).
 * Closed content is inert, so it can't be focused or read; its inputs are
 * ignored by validation.
 */
function Reveal({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      className="grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none"
      style={{ gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0 }}
      inert={!open}
    >
      {/* The inner padding keeps focus outlines from being clipped. */}
      <div className="min-h-0 overflow-hidden">
        <div className="-mx-1 px-1 pt-1">{children}</div>
      </div>
    </div>
  );
}
