/**
 * The brand logo: your uploaded image, or Acme's sample mark (a peak in a
 * rounded square) until you add one. It sits next to the brand name, which
 * is what people read, so it's decorative unless there's no name.
 */
export function BrandMark({
  src = "",
  name = "",
  accentColor,
  color = "#FFFFFF",
  className = "size-8",
}: {
  /** An image URL or data URL; empty shows the sample mark. */
  src?: string;
  /** The brand name shown beside it (empty: the logo gets it as alt text). */
  name?: string;
  accentColor: string;
  color?: string;
  className?: string;
}) {
  if (src) {
    // Height follows the slot; width follows the logo (up to a wordmark's width).
    return (
      <img
        src={src}
        alt={name ? "" : "Logo"}
        className={`${className} w-auto max-w-40 shrink-0 object-contain`}
      />
    );
  }
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect width="32" height="32" rx="9" fill={accentColor} />
      <path
        d="M8.5 23 16 9l7.5 14M11.6 17.5h8.8"
        fill="none"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
