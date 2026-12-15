"use client";

interface SegmentedProps<V extends string> {
  label: string;
  value: V;
  options: { value: V; label: string }[];
  onChange: (value: V) => void;
  tone?: "light" | "dark";
}

export function Segmented<V extends string>({
  label,
  value,
  options,
  onChange,
  tone = "light",
}: SegmentedProps<V>) {
  const styles =
    tone === "dark"
      ? "border-neutral-800 bg-neutral-900 [&>button]:text-neutral-400 [&>button:hover]:text-neutral-100 [&>button[aria-pressed=true]]:bg-neutral-700 [&>button[aria-pressed=true]]:text-white"
      : "border-line bg-canvas [&>button]:text-muted [&>button:hover]:text-ink [&>button[aria-pressed=true]]:bg-surface [&>button[aria-pressed=true]]:text-ink [&>button[aria-pressed=true]]:shadow-sm";

  return (
    <div
      role="group"
      aria-label={label}
      className={`flex rounded-lg border p-0.5 ${styles}`}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className="rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
