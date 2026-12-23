import { siteConfig } from "@/config/site";

export type SiteLink = {
  label: string;
  href: string;
  external?: boolean;
  primary?: boolean;
};

/** Header navigation, shared by the desktop nav and the mobile menu. */
export const siteLinks: SiteLink[] = [
  { label: "Components", href: "/components" },
  { label: "Colors", href: "/colors" },
  { label: "Fonts", href: "/fonts" },
  { label: "Docs", href: "/docs" },
  ...(siteConfig.links.github
    ? [{ label: "GitHub", href: siteConfig.links.github, external: true }]
    : []),
  { label: "Open studio", href: "/studio", primary: true },
];
