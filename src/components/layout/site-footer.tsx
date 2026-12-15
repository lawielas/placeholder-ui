import { LogoMark } from "@/components/common/logo";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-6 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <LogoMark className="size-5 text-ink" />
          <span>
            {siteConfig.name} · {siteConfig.license} licensed · v{siteConfig.version}
          </span>
        </div>
        <p>Built with React, TypeScript and Tailwind CSS.</p>
      </div>
    </footer>
  );
}
