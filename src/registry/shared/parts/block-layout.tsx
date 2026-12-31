import type { ComponentPropsWithoutRef, ReactNode } from "react";

/** The level a block's title starts at; its sub-headings go one level down. */
export type BlockHeadingLevel = "h1" | "h2";

/** The heading level under a block's title: h1 → h2, h2 → h3. */
export function subHeading(level: BlockHeadingLevel) {
  return level === "h1" ? "h2" : "h3";
}

type BlockShellProps = ComponentPropsWithoutRef<"section"> & {
  backgroundColor: string;
  textColor: string;
  /** Classes for the centered inner column (layout, gaps). */
  inner?: string;
  /** A reading-width column (48rem) instead of the full 72rem. */
  narrow?: boolean;
};

/**
 * The outer frame every block shares: full width, laid out by its own width
 * (container queries), with a centered column and the same padding.
 */
export function BlockShell({ backgroundColor, textColor, inner = "", narrow = false, className = "", style, children, ...props }: BlockShellProps) {
  return (
    <section {...props} className={`@container w-full ${className}`} style={{ backgroundColor, color: textColor, ...style }}>
      <div className={`mx-auto w-full ${narrow ? "max-w-3xl" : "max-w-6xl"} px-6 py-16 @3xl:px-10 @3xl:py-20 ${inner}`}>{children}</div>
    </section>
  );
}

type SectionHeaderProps = {
  level: BlockHeadingLevel;
  title: string;
  eyebrow?: string;
  subtitle?: string;
  accentColor?: string;
  mutedColor: string;
  align?: "start" | "center";
  className?: string;
  /** Anything after the subtitle, like a contact link. */
  children?: ReactNode;
};

/** Eyebrow, title and subtitle: the header every section block starts with. */
export function SectionHeader({ level: Heading, title, eyebrow, subtitle, accentColor, mutedColor, align = "start", className = "", children }: SectionHeaderProps) {
  return (
    <header className={`flex max-w-2xl flex-col gap-3 ${align === "center" ? "mx-auto items-center text-center" : ""} ${className}`}>
      {eyebrow && (
        <p className="text-sm font-semibold tracking-wide uppercase" style={{ color: accentColor }}>
          {eyebrow}
        </p>
      )}
      <Heading className="text-3xl font-semibold tracking-tight text-balance [overflow-wrap:anywhere] @2xl:text-4xl">{title}</Heading>
      {subtitle && (
        <p className="text-lg text-pretty [overflow-wrap:anywhere]" style={{ color: mutedColor }}>
          {subtitle}
        </p>
      )}
      {children}
    </header>
  );
}
