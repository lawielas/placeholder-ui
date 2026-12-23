export const PACKAGE_RUNNERS = [
  { id: "npm", run: "npx shadcn@latest" },
  { id: "pnpm", run: "pnpm dlx shadcn@latest" },
  { id: "yarn", run: "yarn dlx shadcn@latest" },
  { id: "bun", run: "bunx --bun shadcn@latest" },
] as const;
export type PackageRunner = (typeof PACKAGE_RUNNERS)[number]["id"];

/**
 * The shadcn CLI command for a component with these settings (an
 * encodeConfig() query). The query is percent-encoded, so nothing in it can
 * end the quoted address.
 */
export function installCommand(origin: string, slug: string, query: string, runner: PackageRunner) {
  const { run } = PACKAGE_RUNNERS.find((item) => item.id === runner) ?? PACKAGE_RUNNERS[0];
  return `${run} add "${origin}/r/${slug}.json${query ? `?${query}` : ""}"`;
}
