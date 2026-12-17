"use client";

import { useState, type HTMLAttributes } from "react";

export type AvatarConfig = {
  name: string;
  image: string;
  status: "none" | "online" | "away" | "busy" | "offline";
  size: number;
  shape: "circle" | "rounded";
  backgroundColor: string;
  textColor: string;
  ringColor: string;
};

export const avatarDefaults: AvatarConfig = {
  // @pui-defaults-start
  name: "Ada Lovelace",
  image: "",
  status: "online",
  size: 56,
  shape: "circle",
  backgroundColor: "#EDE9FE",
  textColor: "#4C1D95",
  ringColor: "#FFFFFF",
  // @pui-defaults-end
};

type AvatarProps = Partial<AvatarConfig> & HTMLAttributes<HTMLSpanElement>;

const STATUS = {
  online: { label: "online", color: "#16A34A" },
  away: { label: "away", color: "#D97706" },
  busy: { label: "busy", color: "#DC2626" },
  offline: { label: "offline", color: "#78716C" },
};

/** "Ada Lovelace" → "AL"; one word → its first letter. */
function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return letters.map((word) => [...word][0]?.toUpperCase() ?? "").join("");
}

/**
 * A photo, or initials when there's no photo (or it fails to load), with an
 * optional status dot. The whole avatar is one image labelled with the name
 * and status ("Ada Lovelace, online"), so screen readers hear it once and
 * the status isn't shown by color alone.
 */
export function Avatar({
  name = avatarDefaults.name,
  image = avatarDefaults.image,
  status = avatarDefaults.status,
  size = avatarDefaults.size,
  shape = avatarDefaults.shape,
  backgroundColor = avatarDefaults.backgroundColor,
  textColor = avatarDefaults.textColor,
  ringColor = avatarDefaults.ringColor,
  className = "",
  style,
  ...props
}: AvatarProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const showImage = Boolean(image) && failed !== image;
  const state = status === "none" ? null : STATUS[status];
  const radius = shape === "circle" ? "9999px" : `${Math.round(size / 4)}px`;

  return (
    <span
      {...props}
      role="img"
      aria-label={state ? `${name}, ${state.label}` : name}
      className={`relative inline-flex shrink-0 ${className}`}
      style={{ width: size, height: size, ...style }}
    >
      <span
        aria-hidden="true"
        className="grid size-full place-items-center overflow-hidden font-semibold select-none"
        style={{ borderRadius: radius, backgroundColor, color: textColor, fontSize: size * 0.38 }}
      >
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element -- exported code works in any React app
          <img src={image} alt="" className="size-full object-cover" onError={() => setFailed(image)} draggable={false} />
        ) : (
          initials(name)
        )}
      </span>
      {state && (
        <span
          aria-hidden="true"
          className="absolute rounded-full"
          style={{
            width: Math.max(10, size * 0.26),
            height: Math.max(10, size * 0.26),
            right: shape === "circle" ? size * 0.02 : -size * 0.06,
            bottom: shape === "circle" ? size * 0.02 : -size * 0.06,
            backgroundColor: state.color,
            boxShadow: `0 0 0 ${Math.max(2, size * 0.05)}px ${ringColor}`,
          }}
        />
      )}
    </span>
  );
}
