"use client";

import { useState, type ComponentPropsWithoutRef } from "react";

import { Cover } from "../../shared/parts/cover";

export type ProfileStat = { label: string; value: string };

export type ProfileCardConfig = {
  photo: string;
  name: string;
  role: string;
  bio: string;
  stats: ProfileStat[];
  followLabel: string;
  followingLabel: string;
  showCover: boolean;
  align: "center" | "start";
  width: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  onAccentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const profileCardDefaults: ProfileCardConfig = {
  // @pui-defaults-start
  photo: "",
  name: "Amara Okafor",
  role: "Type designer, Lagos",
  bio: "Draws letters for screens. Currently teaching a workshop on numerals.",
  stats: [
    { label: "Typefaces", value: "14" },
    { label: "Followers", value: "8.2K" },
    { label: "Following", value: "310" },
  ],
  followLabel: "Follow",
  followingLabel: "Following",
  showCover: true,
  align: "center",
  width: 340,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  onAccentColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  borderRadius: 22,
  // @pui-defaults-end
};

type ProfileCardProps = Partial<ProfileCardConfig> &
  ComponentPropsWithoutRef<"article"> & {
    onFollow?: (following: boolean) => void;
  };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** A person at a glance: photo or initials, what they do, a few numbers and a follow button that keeps its state. */
export function ProfileCard({
  photo = profileCardDefaults.photo,
  name = profileCardDefaults.name,
  role = profileCardDefaults.role,
  bio = profileCardDefaults.bio,
  stats = profileCardDefaults.stats,
  followLabel = profileCardDefaults.followLabel,
  followingLabel = profileCardDefaults.followingLabel,
  showCover = profileCardDefaults.showCover,
  align = profileCardDefaults.align,
  width = profileCardDefaults.width,
  surfaceColor = profileCardDefaults.surfaceColor,
  textColor = profileCardDefaults.textColor,
  mutedColor = profileCardDefaults.mutedColor,
  accentColor = profileCardDefaults.accentColor,
  onAccentColor = profileCardDefaults.onAccentColor,
  borderColor = profileCardDefaults.borderColor,
  borderRadius = profileCardDefaults.borderRadius,
  onFollow,
  className = "",
  style,
  ...props
}: ProfileCardProps) {
  const [following, setFollowing] = useState(false);
  const centered = align === "center";
  return (
    <article
      {...props}
      aria-label={name}
      className={`w-full overflow-hidden border ${className}`}
      style={{ maxWidth: width, backgroundColor: surfaceColor, color: textColor, borderColor, borderRadius, ...style }}
    >
      {showCover && (
        <div className="relative h-24">
          <Cover seed={name.length} color={accentColor} surface={surfaceColor} />
        </div>
      )}
      <div
        className={`flex flex-col gap-4 px-6 pb-6 ${showCover ? "-mt-10" : "pt-6"} ${centered ? "items-center text-center" : "items-start"}`}
      >
        {photo ? (
          <img src={photo} alt="" className="relative size-20 rounded-full border-4 object-cover" style={{ borderColor: surfaceColor }} />
        ) : (
          <span
            aria-hidden="true"
            className="relative grid size-20 place-items-center rounded-full border-4 text-2xl font-semibold"
            style={{ borderColor: surfaceColor, backgroundColor: accentColor, color: onAccentColor }}
          >
            {initials(name)}
          </span>
        )}
        <div>
          <p className="text-lg font-semibold">{name}</p>
          {role && (
            <p className="text-sm" style={{ color: mutedColor }}>
              {role}
            </p>
          )}
        </div>
        {bio && <p className="text-sm leading-relaxed text-pretty">{bio}</p>}
        {stats.length > 0 && (
          <dl className={`flex w-full flex-wrap gap-x-8 gap-y-3 border-y py-4 ${centered ? "justify-center" : ""}`} style={{ borderColor }}>
            {stats.map((stat, index) => (
              <div key={`${stat.label}-${index}`} className="flex flex-col-reverse">
                <dt className="text-xs" style={{ color: mutedColor }}>
                  {stat.label}
                </dt>
                <dd className="m-0 text-lg font-semibold tabular-nums">{stat.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <button
          type="button"
          onClick={() => {
            setFollowing(!following);
            onFollow?.(!following);
          }}
          className="min-h-11 w-full cursor-pointer border px-5 text-sm font-semibold transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
          style={{
            backgroundColor: following ? surfaceColor : accentColor,
            color: following ? textColor : onAccentColor,
            borderColor: following ? borderColor : accentColor,
            borderRadius: Math.min(borderRadius, 14),
            outlineColor: accentColor,
          }}
        >
          {/* The words change, so there's no aria-pressed to contradict them. */}
          {following ? followingLabel : followLabel} <span className="sr-only">{name}</span>
        </button>
      </div>
    </article>
  );
}
