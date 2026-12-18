"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
} from "react";

export type CouponCardConfig = {
  amount: string;
  title: string;
  description: string;
  code: string;
  expires: string;
  copyLabel: string;
  copiedLabel: string;
  backgroundColor: string;
  textColor: string;
  stubColor: string;
  stubTextColor: string;
  borderRadius: number;
};

export const couponCardDefaults: CouponCardConfig = {
  // @pui-defaults-start
  amount: "25% off",
  title: "Spring sale",
  description: "On every plan, for your first year.",
  code: "SPRING25",
  expires: "Ends March 31",
  copyLabel: "Copy",
  copiedLabel: "Copied!",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  stubColor: "#6D28D9",
  stubTextColor: "#FFFFFF",
  borderRadius: 18,
  // @pui-defaults-end
};

type CouponCardProps = Partial<CouponCardConfig> &
  HTMLAttributes<HTMLElement> & {
    onCopy?: (code: string) => void;
  };

async function copyText(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back below (permission denied, http page).
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  Object.assign(area.style, { position: "fixed", opacity: "0" });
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
 * A coupon shaped like a ticket: notched edges (a CSS mask, no images), a
 * dashed tear line, and a stub with the code and a copy button. The button
 * is named with the code ("Copy code SPRING25") and the result is
 * announced politely.
 */
export function CouponCard({
  amount = couponCardDefaults.amount,
  title = couponCardDefaults.title,
  description = couponCardDefaults.description,
  code = couponCardDefaults.code,
  expires = couponCardDefaults.expires,
  copyLabel = couponCardDefaults.copyLabel,
  copiedLabel = couponCardDefaults.copiedLabel,
  backgroundColor = couponCardDefaults.backgroundColor,
  textColor = couponCardDefaults.textColor,
  stubColor = couponCardDefaults.stubColor,
  stubTextColor = couponCardDefaults.stubTextColor,
  borderRadius = couponCardDefaults.borderRadius,
  onCopy,
  className = "",
  style,
  ...props
}: CouponCardProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    const ok = await copyText(code);
    setStatus(ok ? "copied" : "failed");
    if (ok) onCopy?.(code);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  }

  // Two round notches where the tear line meets the edges.
  const notch =
    "radial-gradient(circle at var(--tear) 0, transparent 12px, #000 12.5px) top / 100% 51% no-repeat, radial-gradient(circle at var(--tear) 100%, transparent 12px, #000 12.5px) bottom / 100% 51% no-repeat";

  return (
    // The mask would clip a shadow on the ticket itself; a drop-shadow on a
    // wrapper follows the notched outline instead.
    <div className="w-full max-w-md drop-shadow-[0_10px_18px_rgb(0_0_0/0.14)]">
      <article
        {...props}
        className={`relative flex w-full overflow-hidden ${className}`}
        style={
          {
            "--tear": "68%",
            borderRadius,
            color: textColor,
            mask: notch,
            WebkitMask: notch,
            ...style,
          } as CSSProperties
        }
      >
        <div
          className="flex min-w-0 flex-[68] flex-col gap-1 p-5"
          style={{ backgroundColor }}
        >
          <p className="m-0 text-xs font-semibold tracking-widest uppercase opacity-80">
            {title}
          </p>
          <h3 className="m-0 text-3xl font-bold tracking-tight">{amount}</h3>
          {description && (
            <p className="m-0 text-sm leading-snug opacity-90">{description}</p>
          )}
          {expires && (
            <p className="m-0 mt-auto pt-2 text-xs font-medium opacity-80">
              {expires}
            </p>
          )}
        </div>
        {/* The tear line. */}
        <div
          aria-hidden="true"
          className="w-0 border-l-2 border-dashed"
          style={{ borderColor: stubColor, backgroundColor }}
        />
        <div
          className="flex flex-[32] flex-col items-center justify-center gap-2 p-4 text-center"
          style={{ backgroundColor: stubColor, color: stubTextColor }}
        >
          <p className="m-0 text-[11px] font-semibold tracking-widest uppercase opacity-90">
            Code
          </p>
          <p className="m-0 font-mono text-base font-bold tracking-wider break-all">
            {code}
          </p>
          <button
            type="button"
            onClick={copy}
            aria-label={`${copyLabel} code ${code}`}
            className="mt-1 cursor-pointer rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              borderColor: stubTextColor,
              color: stubTextColor,
              outlineColor: stubTextColor,
            }}
          >
            {status === "copied" ? copiedLabel : copyLabel}
          </button>
        </div>
        <p aria-live="polite" className="sr-only">
          {status === "copied"
            ? "Code copied"
            : status === "failed"
              ? `Couldn't copy. The code is ${code}.`
              : ""}
        </p>
      </article>
    </div>
  );
}
