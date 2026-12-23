import { describe, expect, it } from "vitest";

import { installCommand } from "@/lib/install-command";
import { encodeConfig } from "@/lib/url-state";
import { generateComponentCode } from "@/studio/code-generator/generate-code";

import { getComponent, getComponentSlugs } from "./lookup";
import { registryIndex, registryItem } from "./registry-item";

describe("shadcn registry items", () => {
  it.each(getComponentSlugs())("%s installs exactly what the studio copies", (slug) => {
    const { definition, source } = getComponent(slug)!;
    const config = { ...definition.defaults, ...definition.presets.at(-1)?.values };
    const item = registryItem(slug, encodeConfig(definition.defaults, config))!;
    expect(item.files[0].content).toBe(
      generateComponentCode(source.tsx, config, { clientComponent: definition.clientComponent }),
    );
    expect(item.docs).not.toContain("weren't valid");
  });

  it("falls back to the default for an invalid setting, and says so", () => {
    const item = registryItem("gradient-button", "?borderRadius=huge&label=Go")!;
    expect(item.files[0].content).toContain('label: "Go"');
    expect(item.docs).toContain("borderRadius");
  });

  it("knows only real components", () => {
    expect(registryItem("nope", "")).toBeNull();
    expect(registryItem("constructor", "")).toBeNull();
    expect(registryIndex().items.map((item) => item.name)).toEqual(getComponentSlugs());
  });
});

describe("install command", () => {
  it("keeps anything typed inside the quotes", () => {
    const query = encodeConfig({ label: "" }, { label: '"; rm -rf / $(x) `y` \\' });
    expect(installCommand("https://a.b", "tabs", query, "pnpm")).toMatch(
      /^pnpm dlx shadcn@latest add "https:\/\/a\.b\/r\/tabs\.json\?label=[\w%+.*-]+"$/,
    );
  });

  it("leaves the query out when nothing changed", () => {
    expect(installCommand("https://a.b", "tabs", "", "npm")).toBe('npx shadcn@latest add "https://a.b/r/tabs.json"');
  });
});
