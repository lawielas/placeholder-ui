import { categories } from "@/config/categories";
import { docsPages } from "@/config/docs";
import { siteConfig } from "@/config/site";
import { siteUrl } from "@/config/site-url";
import { getComponent, getComponentSlugs } from "@/registry/lookup";

/** A plain-text guide to the site for AI assistants: https://llmstxt.org */
export function GET() {
  const components = getComponentSlugs().map((slug) => ({ slug, ...getComponent(slug)!.definition }));
  const link = (title: string, path: string, note: string) => `- [${title}](${siteUrl}${path}): ${note}`;

  const text = [
    `# ${siteConfig.name}`,
    `> ${siteConfig.description} Components need React 18+ and Tailwind CSS v4, and nothing else.`,
    [
      `Each component is one file you own. Its source is at ${siteUrl}/r/<slug>.json, in the shadcn registry format`,
      `(files[0].content). Every setting is a prop, and can be set in the query, e.g. ${siteUrl}/r/tabs.json?borderRadius=4.`,
      `Install with: npx shadcn@latest add "${siteUrl}/r/<slug>.json"`,
    ].join("\n"),
    `## Docs\n\n${docsPages.map((page) => link(page.label, page.href, page.description)).join("\n")}`,
    ...categories.flatMap((category) => {
      const items = components.filter((component) => component.category === category.id);
      return items.length
        ? [`## ${category.label}\n\n${items.map((item) => link(item.name, `/components/${item.slug}`, item.description)).join("\n")}`]
        : [];
    }),
    `## Design help\n\n${[
      link("Colors", "/colors", "named colors with shades, contrast pairings and meanings"),
      link("Brand palettes", "/colors/brands", "palettes with proportions and reasons, all passing WCAG AA"),
      link("Color playground", "/colors/playground", "choose colors, check contrast, get fixes"),
      link("Fonts", "/fonts", "free typefaces: where each works and where to avoid it"),
      link("Font pairings", "/fonts/pairings", "heading and body fonts that work together"),
    ].join("\n")}`,
  ].join("\n\n");

  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
