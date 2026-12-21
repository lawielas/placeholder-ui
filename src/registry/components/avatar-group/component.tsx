import type { HTMLAttributes } from "react";

export type AvatarGroupConfig = {
  label: string;
  people: string[];
  max: number;
  size: number;
  overlap: number;
  colorful: boolean;
  backgroundColor: string;
  textColor: string;
  ringColor: string;
};

export const avatarGroupDefaults: AvatarGroupConfig = {
  // @pui-defaults-start
  label: "Design team",
  people: [
    "Ada Lovelace",
    "Grace Hopper",
    "Alan Turing",
    "Katherine Johnson",
    "Margaret Hamilton",
    "Tim Berners-Lee",
  ],
  max: 4,
  size: 40,
  overlap: 20,
  colorful: true,
  backgroundColor: "#EDE9FE",
  textColor: "#4C1D95",
  ringColor: "#FFFFFF",
  // @pui-defaults-end
};

type AvatarGroupProps = Partial<AvatarGroupConfig> &
  HTMLAttributes<HTMLUListElement>;

/** Light tints with dark text: every pair passes WCAG AA. */
const PALETTE = [
  { background: "#EDE9FE", text: "#5B21B6" },
  { background: "#E0F2FE", text: "#075985" },
  { background: "#D1FAE5", text: "#065F46" },
  { background: "#FEF3C7", text: "#92400E" },
  { background: "#FFE4E6", text: "#9F1239" },
];

/** "Ada Lovelace" → "AL"; one word → its first letter. */
function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters =
    words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return letters.map((word) => [...word][0]?.toUpperCase() ?? "").join("");
}

/** The same name always gets the same color. */
function colorFor(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}

/** "Ada", "Ada and Grace", "Ada, Grace and Alan". */
function joinNames(names: string[]) {
  return names.length < 2
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/**
 * Overlapping avatars with a "+3" for the rest. It's a list named by its
 * label, each avatar is an image named after the person, and "+3" names the
 * people it stands for, so nobody is hidden from screen reader users.
 */
export function AvatarGroup({
  label = avatarGroupDefaults.label,
  people = avatarGroupDefaults.people,
  max = avatarGroupDefaults.max,
  size = avatarGroupDefaults.size,
  overlap = avatarGroupDefaults.overlap,
  colorful = avatarGroupDefaults.colorful,
  backgroundColor = avatarGroupDefaults.backgroundColor,
  textColor = avatarGroupDefaults.textColor,
  ringColor = avatarGroupDefaults.ringColor,
  className = "",
  ...props
}: AvatarGroupProps) {
  // Show "+N" only when it hides at least two people; otherwise show them all.
  const visible = people.length > max + 1 ? people.slice(0, max) : people;
  const hidden = people.slice(visible.length);
  const circle = {
    width: size,
    height: size,
    fontSize: size * 0.36,
    boxShadow: `0 0 0 ${Math.max(2, Math.round(size / 16))}px ${ringColor}`,
  };
  const pull = { marginInlineStart: -Math.round((size * overlap) / 100) };

  return (
    <ul
      {...props}
      aria-label={label}
      className={`flex items-center ${className}`}
    >
      {visible.map((name, index) => {
        const color = colorful
          ? colorFor(name)
          : { background: backgroundColor, text: textColor };
        return (
          <li
            key={`${name}-${index}`}
            className="relative hover:z-10"
            style={index > 0 ? pull : undefined}
          >
            <span
              role="img"
              aria-label={name}
              title={name}
              className="grid place-items-center rounded-full font-semibold select-none motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
              style={{
                ...circle,
                backgroundColor: color.background,
                color: color.text,
              }}
            >
              <span aria-hidden="true">{initials(name)}</span>
            </span>
          </li>
        );
      })}
      {hidden.length > 0 && (
        <li className="relative" style={visible.length > 0 ? pull : undefined}>
          <span
            role="img"
            aria-label={`and ${hidden.length} more: ${joinNames(hidden)}`}
            className="grid place-items-center rounded-full font-semibold tabular-nums select-none"
            style={{
              ...circle,
              fontSize: size * 0.34,
              backgroundColor,
              color: textColor,
            }}
          >
            <span aria-hidden="true">+{hidden.length}</span>
          </span>
        </li>
      )}
    </ul>
  );
}
