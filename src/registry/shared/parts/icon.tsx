/**
 * An outline icon drawn from one SVG path on a 24×24 grid, in the style of
 * Lucide (lucide.dev, ISC license), where the studio's icons come from.
 * Decorative: name the thing next to it, not the icon.
 */
export function Icon({ d, className = "size-5", strokeWidth = 2 }: { d: string; className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={d} />
    </svg>
  );
}
