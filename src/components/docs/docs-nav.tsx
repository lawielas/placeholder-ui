import { NavLink } from "@/components/layout/nav-link";
import { docsPages } from "@/config/docs";

export function DocsNav() {
  return (
    <nav aria-label="Documentation" className="lg:sticky lg:top-24 lg:self-start">
      <p className="mb-3 text-xs font-semibold tracking-wider text-muted uppercase">Docs</p>
      <ul className="flex flex-wrap gap-1 lg:flex-col">
        {docsPages.map((page) => (
          <li key={page.href}>
            <NavLink
              href={page.href}
              exact
              className="block rounded-md px-3 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:bg-line/60 hover:text-ink aria-[current]:bg-line/60 aria-[current]:text-ink"
            >
              {page.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
