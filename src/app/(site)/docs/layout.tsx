import Link from "next/link";

const pages = [
  { href: "/docs", label: "Overview" },
  { href: "/docs/getting-started", label: "Getting started" },
  { href: "/docs/fonts", label: "Fonts" },
  { href: "/docs/contributing", label: "Contributing" },
];

export default function DocsLayout({ children }: LayoutProps<"/docs">) {
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-10 px-6 py-12 lg:grid-cols-[200px_minmax(0,1fr)]">
      <nav aria-label="Documentation" className="lg:sticky lg:top-24 lg:self-start">
        <p className="mb-3 text-xs font-semibold tracking-wider text-muted uppercase">Docs</p>
        <ul className="flex flex-wrap gap-1 lg:flex-col">
          {pages.map((page) => (
            <li key={page.href}>
              <Link
                href={page.href}
                className="block rounded-md px-3 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:bg-line/60 hover:text-ink"
              >
                {page.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <main className="min-w-0">{children}</main>
    </div>
  );
}
