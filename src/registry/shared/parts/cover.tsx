/** A drawn stand-in for a cover image: the same shapes every time for a `seed`, different between them. */
export function Cover({ seed, color, surface }: { seed: number; color: string; surface: string }) {
  const x = 60 + ((seed * 97) % 200);
  const y = 40 + ((seed * 53) % 100);
  return (
    <svg
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="absolute inset-0 size-full"
      style={{ backgroundColor: `color-mix(in srgb, ${color} 14%, ${surface})` }}
    >
      <circle cx={x} cy={y} r="70" fill={color} opacity="0.55" />
      <circle cx={320 - x} cy={180 - y / 2} r="90" fill={color} opacity="0.25" />
      <path d={`M0 ${130 - (seed % 3) * 20} Q 80 ${90 + (seed % 4) * 15} 160 130 T 320 ${110 + (seed % 2) * 30} V180 H0Z`} fill={color} opacity="0.35" />
    </svg>
  );
}
