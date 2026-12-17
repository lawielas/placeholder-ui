"use client";

import { useEffect, useRef, useState, type ComponentPropsWithoutRef, type MouseEvent } from "react";

export type CopyButtonConfig = {
  text: string;
  label: string;
  copiedLabel: string;
  showText: boolean;
  resetAfter: number;
  backgroundColor: string;
  textColor: string;
  borderColor: string;
  successColor: string;
  borderRadius: number;
  fontSize: number;
};

export const copyButtonDefaults: CopyButtonConfig = {
  // @pui-defaults-start
  text: "https://placeholderui.dev",
  label: "Copy",
  copiedLabel: "Copied",
  showText: true,
  resetAfter: 2000,
  backgroundColor: "#FFFFFF",
  textColor: "#0C0A09",
  borderColor: "#D6D3D1",
  successColor: "#047857",
  borderRadius: 12,
  fontSize: 14,
  // @pui-defaults-end
};

type CopyButtonProps = Partial<CopyButtonConfig> &
  ComponentPropsWithoutRef<"div"> & {
    onCopy?: (text: string) => void;
  };

type Status = "idle" | "copied" | "failed";

/** Copy with the Clipboard API, falling back to a hidden textarea. */
async function copyText(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the fallback (e.g. permission denied, http page).
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  Object.assign(area.style, { position: "fixed", opacity: "0", pointerEvents: "none" });
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

/**
 * Copies text with one click. The copy icon turns into a check and the
 * label into "Copied", and screen readers hear "Copied to clipboard" (or
 * that it failed) through a polite live region. Shows the text beside the
 * button like a code snippet, or just the button.
 */
export function CopyButton({
  text = copyButtonDefaults.text,
  label = copyButtonDefaults.label,
  copiedLabel = copyButtonDefaults.copiedLabel,
  showText = copyButtonDefaults.showText,
  resetAfter = copyButtonDefaults.resetAfter,
  backgroundColor = copyButtonDefaults.backgroundColor,
  textColor = copyButtonDefaults.textColor,
  borderColor = copyButtonDefaults.borderColor,
  successColor = copyButtonDefaults.successColor,
  borderRadius = copyButtonDefaults.borderRadius,
  fontSize = copyButtonDefaults.fontSize,
  onCopy,
  className = "",
  style,
  ...props
}: CopyButtonProps) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    const ok = await copyText(text);
    setStatus(ok ? "copied" : "failed");
    if (ok) onCopy?.(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), resetAfter);
  }

  const copied = status === "copied";
  const icon = (
    <span aria-hidden="true" className="relative grid size-[1.15em] place-items-center">
      <svg
        viewBox="0 0 24 24"
        width="1.15em"
        height="1.15em"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`absolute transition-[opacity,scale] duration-200 motion-reduce:transition-none ${copied ? "scale-50 opacity-0" : "scale-100 opacity-100"}`}
      >
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15V6a2 2 0 0 1 2-2h8" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        width="1.15em"
        height="1.15em"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`absolute transition-[opacity,scale] duration-200 motion-reduce:transition-none ${copied ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
      >
        <path d="m5 12.5 4.5 4.5L19 7.5" />
      </svg>
    </span>
  );

  return (
    <div
      {...props}
      className={`inline-flex max-w-full items-center gap-2 border p-1.5 ${showText ? "" : "border-transparent p-0"} ${className}`}
      style={{
        backgroundColor: showText ? backgroundColor : "transparent",
        borderColor: showText ? borderColor : "transparent",
        borderRadius,
        color: textColor,
        fontSize,
        ...style,
      }}
    >
      {showText && <code className="min-w-0 truncate px-2 font-mono">{text}</code>}
      <button
        type="button"
        onClick={copy}
        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border px-3 py-1.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{
          backgroundColor,
          borderColor,
          borderRadius: Math.max(0, borderRadius - 4),
          color: copied ? successColor : textColor,
          outlineColor: textColor,
        }}
      >
        {icon}
        <span>{copied ? copiedLabel : label}</span>
      </button>
      <span aria-live="polite" className="sr-only">
        {status === "copied" ? "Copied to clipboard" : status === "failed" ? "Couldn't copy. Select the text and copy it manually." : ""}
      </span>
    </div>
  );
}
