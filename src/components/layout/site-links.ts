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
  { label: "Docs", href: "/docs" },
  ...(siteConfig.links.github
    ? [{ label: "GitHub", href: siteConfig.links.github, external: true }]
    : []),
  // Rendered by StudioLink: the gallery, or the last component customized.
  { label: "Open studio", href: "/components", primary: true },
];
