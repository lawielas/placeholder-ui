import { siteConfig } from "@/config/site";

/** Dashed square = a placeholder, filled square = your component. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect
        x="2.5"
        y="2.5"
        width="27"
        height="27"
        rx="8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <rect
        x="10"
        y="10"
        width="12"
        height="12"
        rx="3.5"
        fill="var(--color-accent)"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark className="size-7" />
      <span className="font-display text-lg font-semibold tracking-tight">
        {siteConfig.name}
      </span>
    </span>
  );
}
