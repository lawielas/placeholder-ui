import type { ComponentPropsWithoutRef, CSSProperties } from "react";

export type BreadcrumbConfig = {
  labels: string;
  separator: "slash" | "chevron" | "dot";
  showHomeIcon: boolean;
  textColor: string;
  currentColor: string;
  hoverColor: string;
  fontSize: number;
  gap: number;
};

export const breadcrumbDefaults: BreadcrumbConfig = {
  // @pui-defaults-start
  labels: "Home, Components, Navigation, Breadcrumb",
  separator: "chevron",
  showHomeIcon: true,
  textColor: "#6B6866",
  currentColor: "#0C0A09",
  hoverColor: "#6D28D9",
  fontSize: 14,
  gap: 8,
  // @pui-defaults-end
};

export type BreadcrumbItem = { label: string; href?: string };

type BreadcrumbProps = Partial<BreadcrumbConfig> &
  ComponentPropsWithoutRef<"nav"> & {
    /** Real links for your app. Falls back to `labels` (comma-separated). */
    items?: BreadcrumbItem[];
  };

function Separator({ kind }: { kind: BreadcrumbConfig["separator"] }) {
  if (kind === "slash") return <span aria-hidden="true">/</span>;
  if (kind === "dot") return <span aria-hidden="true">·</span>;
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 4 4 4-4 4" />
    </svg>
  );
}

export function Breadcrumb({
  labels = breadcrumbDefaults.labels,
  separator = breadcrumbDefaults.separator,
  showHomeIcon = breadcrumbDefaults.showHomeIcon,
  textColor = breadcrumbDefaults.textColor,
  currentColor = breadcrumbDefaults.currentColor,
  hoverColor = breadcrumbDefaults.hoverColor,
  fontSize = breadcrumbDefaults.fontSize,
  gap = breadcrumbDefaults.gap,
  items,
  className = "",
  style,
  ...props
}: BreadcrumbProps) {
  const crumbs: BreadcrumbItem[] =
    items ??
    labels
      .split(",")
      .map((label) => label.trim())
      .filter(Boolean)
      .map((label) => ({ label, href: "#" }));

  return (
    <nav
      aria-label="Breadcrumb"
      {...props}
      className={className}
      style={{ fontSize, ...style }}
    >
      <ol className="flex flex-wrap items-center" style={{ gap, color: textColor }}>
        {crumbs.map((crumb, index) => {
          const isCurrent = index === crumbs.length - 1;
          const content = (
            <>
              {index === 0 && showHomeIcon && (
                <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
                </svg>
              )}
              {crumb.label}
            </>
          );

          return (
            <li key={`${crumb.label}-${index}`} className="inline-flex items-center" style={{ gap }}>
              {isCurrent || !crumb.href ? (
                <span
                  aria-current={isCurrent ? "page" : undefined}
                  className="inline-flex items-center gap-1.5 font-medium"
                  style={{ color: isCurrent ? currentColor : undefined }}
                >
                  {content}
                </span>
              ) : (
                <a
                  href={crumb.href}
                  className="inline-flex items-center gap-1.5 rounded-sm underline-offset-4 transition-colors hover:text-[var(--crumb-hover)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ "--crumb-hover": hoverColor } as CSSProperties}
                >
                  {content}
                </a>
              )}
              {!isCurrent && <Separator kind={separator} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
