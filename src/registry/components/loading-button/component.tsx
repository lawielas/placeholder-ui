"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type MouseEvent,
} from "react";

export type LoadingButtonConfig = {
  label: string;
  loadingLabel: string;
  loading: boolean;
  loadOnClick: boolean;
  duration: number;
  spinnerPosition: "start" | "end" | "replace";
  backgroundColor: string;
  textColor: string;
  borderRadius: number;
  paddingX: number;
  paddingY: number;
  fontSize: number;
};

export const loadingButtonDefaults: LoadingButtonConfig = {
  // @pui-defaults-start
  label: "Save changes",
  loadingLabel: "Saving…",
  loading: false,
  loadOnClick: true,
  duration: 5,
  spinnerPosition: "start",
  backgroundColor: "#6D28D9",
  textColor: "#FFFFFF",
  borderRadius: 10,
  paddingX: 20,
  paddingY: 10,
  fontSize: 14,
  // @pui-defaults-end
};

type LoadingButtonProps = Partial<LoadingButtonConfig> &
  Omit<ComponentPropsWithoutRef<"button">, "onClick"> & {
    /**
     * Return a Promise to stay loading until it settles. Otherwise, with
     * `loadOnClick`, the button shows its loading state for `duration` seconds.
     */
    onClick?: (event: MouseEvent<HTMLButtonElement>) => void | Promise<unknown>;
  };

function Spinner({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className="shrink-0 animate-spin motion-reduce:animate-[spin_1.5s_linear_infinite]"
      fill="none"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Loading state comes from (in order) the `loading` prop, a Promise returned
 * by `onClick`, or `loadOnClick` for `duration` seconds. While loading, the
 * button stays focusable (aria-disabled, not disabled) so keyboard focus
 * isn't lost, ignores clicks, and announces `loadingLabel`.
 */
export function LoadingButton({
  label = loadingButtonDefaults.label,
  loadingLabel = loadingButtonDefaults.loadingLabel,
  loading: loadingProp = loadingButtonDefaults.loading,
  loadOnClick = loadingButtonDefaults.loadOnClick,
  duration = loadingButtonDefaults.duration,
  spinnerPosition = loadingButtonDefaults.spinnerPosition,
  backgroundColor = loadingButtonDefaults.backgroundColor,
  textColor = loadingButtonDefaults.textColor,
  borderRadius = loadingButtonDefaults.borderRadius,
  paddingX = loadingButtonDefaults.paddingX,
  paddingY = loadingButtonDefaults.paddingY,
  fontSize = loadingButtonDefaults.fontSize,
  className = "",
  children,
  style,
  onClick,
  type = "button",
  ...props
}: LoadingButtonProps) {
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const loading = loadingProp || busy;

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (loading) {
      event.preventDefault();
      return;
    }

    const result = onClick?.(event);
    if (event.defaultPrevented) return;

    if (result && typeof result.then === "function") {
      setBusy(true);
      result.then(
        () => mounted.current && setBusy(false),
        () => mounted.current && setBusy(false),
      );
    } else if (loadOnClick) {
      setBusy(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setBusy(false), duration * 1000);
    }
  }

  const text = children ?? label;
  const spinner = <Spinner size={Math.round(fontSize * 1.15)} />;
  const replace = loading && spinnerPosition === "replace";

  return (
    <>
      <button
        {...props}
        type={type}
        aria-busy={loading || undefined}
        aria-disabled={loading || props["aria-disabled"] || undefined}
        onClick={handleClick}
        className={`relative inline-flex cursor-pointer items-center justify-center gap-2 font-semibold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-progress aria-disabled:opacity-80 ${className}`}
        style={{
          backgroundColor,
          color: textColor,
          borderRadius,
          padding: `${paddingY}px ${paddingX}px`,
          fontSize,
          outlineColor: backgroundColor,
          ...style,
        }}
      >
        {loading && spinnerPosition === "start" && spinner}
        {/* "replace" keeps the label in place (invisible) so the width holds. */}
        <span className={replace ? "invisible" : undefined}>
          {loading && !replace ? loadingLabel : text}
        </span>
        {loading && spinnerPosition === "end" && spinner}
        {replace && (
          <span className="absolute inset-0 grid place-items-center">{spinner}</span>
        )}
      </button>
      <span role="status" className="sr-only">
        {loading ? loadingLabel : ""}
      </span>
    </>
  );
}
