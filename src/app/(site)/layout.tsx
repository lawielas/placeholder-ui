import { SiteShell } from "@/components/layout/site-shell";

/** Chrome for the website. The isolated /preview route opts out of it. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <SiteShell>{children}</SiteShell>;
}
