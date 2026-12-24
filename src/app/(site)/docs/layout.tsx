import { DocsNav } from "@/components/docs/docs-nav";

export default function DocsLayout({ children }: LayoutProps<"/docs">) {
  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)] gap-10 px-6 py-8 lg:grid-cols-[200px_minmax(0,1fr)]">
      <DocsNav />
      <main className="min-w-0">{children}</main>
    </div>
  );
}
