import type { ComponentPropsWithoutRef } from "react";

import { BlockShell, SectionHeader, subHeading, type BlockHeadingLevel } from "../../shared/parts/block-layout";
import { safeHref } from "../../shared/parts/safe-href";

export type TeamMember = { name: string; role: string; bio: string; links: { label: string; href: string }[] };

export type TeamSectionConfig = {
  title: string;
  subtitle: string;
  members: TeamMember[];
  layout: "cards" | "list";
  headingLevel: BlockHeadingLevel;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const teamSectionDefaults: TeamSectionConfig = {
  // @pui-defaults-start
  title: "The people behind it",
  subtitle: "A small team in four time zones. Write to any of us.",
  members: [
    {
      name: "Ines Marchetti",
      role: "Founder",
      bio: "Started this after rebuilding the same dialog for the ninth time.",
      links: [{ label: "Email", href: "mailto:ines@example.com" }],
    },
    {
      name: "Kwame Boateng",
      role: "Engineering",
      bio: "Keeps it fast, and keeps a list of every shortcut we didn't take.",
      links: [{ label: "Email", href: "mailto:kwame@example.com" }],
    },
    {
      name: "Sana Qureshi",
      role: "Design",
      bio: "Tests everything with one hand, in bright sun, on a five-year-old phone.",
      links: [{ label: "Email", href: "mailto:sana@example.com" }],
    },
    {
      name: "Elias Berg",
      role: "Support",
      bio: "Answers your messages, then asks the rest of us to fix the cause.",
      links: [{ label: "Email", href: "mailto:elias@example.com" }],
    },
  ],
  layout: "cards",
  headingLevel: "h2",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#B45309",
  borderColor: "#E7E5E4",
  borderRadius: 20,
  // @pui-defaults-end
};

type TeamSectionProps = Omit<Partial<TeamSectionConfig>, "members"> &
  ComponentPropsWithoutRef<"section"> & {
    /** Give a person a `photo` URL to show it instead of their initials. */
    members?: (TeamMember & { photo?: string })[];
  };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** The people behind a product: a list of names, roles and a line about each, with ways to reach them. */
export function TeamSection({
  title = teamSectionDefaults.title,
  subtitle = teamSectionDefaults.subtitle,
  members = teamSectionDefaults.members,
  layout = teamSectionDefaults.layout,
  headingLevel = teamSectionDefaults.headingLevel,
  backgroundColor = teamSectionDefaults.backgroundColor,
  textColor = teamSectionDefaults.textColor,
  mutedColor = teamSectionDefaults.mutedColor,
  accentColor = teamSectionDefaults.accentColor,
  borderColor = teamSectionDefaults.borderColor,
  borderRadius = teamSectionDefaults.borderRadius,
  ...props
}: TeamSectionProps) {
  const Name = subHeading(headingLevel);
  const cards = layout === "cards";
  return (
    <BlockShell {...props} backgroundColor={backgroundColor} textColor={textColor} inner="flex flex-col gap-12">
      <SectionHeader level={headingLevel} title={title} subtitle={subtitle} mutedColor={mutedColor} />
      <ul
        className={cards ? "grid gap-x-6 gap-y-10 @lg:grid-cols-2 @4xl:grid-cols-4" : "grid border-t @4xl:grid-cols-2 @4xl:gap-x-12"}
        style={{ borderColor }}
      >
        {members.map((member, index) => (
          <li
            key={`${member.name}-${index}`}
            className={cards ? "flex flex-col gap-4" : "flex items-start gap-5 border-b py-6"}
            style={{ borderColor }}
          >
            {member.photo ? (
              <img
                src={member.photo}
                alt=""
                className={`shrink-0 object-cover ${cards ? "aspect-4/3 w-full" : "size-16"}`}
                style={{ borderRadius }}
              />
            ) : (
              <span
                aria-hidden="true"
                className={`grid shrink-0 place-items-center font-semibold ${cards ? "aspect-4/3 w-full text-4xl" : "size-16 text-lg"}`}
                style={{
                  borderRadius: cards ? borderRadius : Math.min(borderRadius, 16),
                  backgroundColor: `color-mix(in srgb, ${accentColor} 12%, ${backgroundColor})`,
                }}
              >
                {initials(member.name)}
              </span>
            )}
            <div>
              <Name className="text-lg font-semibold">{member.name}</Name>
              {member.role && (
                <p className="text-sm font-medium" style={{ color: accentColor }}>
                  {member.role}
                </p>
              )}
              {member.bio && (
                <p className="mt-2 text-sm leading-relaxed text-pretty" style={{ color: mutedColor }}>
                  {member.bio}
                </p>
              )}
              {member.links.length > 0 && (
                <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {member.links.map((link, linkIndex) => (
                    <a
                      key={linkIndex}
                      href={safeHref(link.href)}
                      className="rounded-sm py-1 font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
                      style={{ outlineColor: accentColor }}
                    >
                      {link.label}
                      {/* "Email" alone doesn't say whose, out of context. */} <span className="sr-only">{member.name}</span>
                    </a>
                  ))}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </BlockShell>
  );
}
