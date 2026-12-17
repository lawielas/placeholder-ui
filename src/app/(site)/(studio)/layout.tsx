import { StudioSidebar, type SidebarGroup } from "@/components/studio/studio-sidebar";
import { categories } from "@/config/categories";
import { getComponent, getComponentSlugs } from "@/registry/lookup";

/** Every component, grouped by category in display order, A–Z within each. */
function sidebarGroups(): SidebarGroup[] {
  const items = getComponentSlugs().flatMap((slug) => {
    const definition = getComponent(slug)?.definition;
    return definition ? [{ slug, name: definition.name, category: definition.category }] : [];
  });
  return categories
    .map((category) => ({
      id: category.id,
      label: category.label,
      items: items
        .filter((item) => item.category === category.id)
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(({ slug, name }) => ({ slug, name })),
    }))
    .filter((group) => group.items.length > 0);
}

/**
 * The studio: /studio and every /components/<slug> page share this layout,
 * so the sidebar stays put while you move between components.
 */
export default function StudioLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <StudioSidebar groups={sidebarGroups()} />
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
