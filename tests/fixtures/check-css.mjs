/**
 * After building the fixtures, check that Tailwind generated the utilities
 * the exported components rely on (a missing @source or a dynamic class
 * would silently drop them).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const root = import.meta.dirname;

const REQUIRED = [
  "animate-spin", // loading button
  "animate-pulse", // skeleton loader
  "bg-clip-text", // gradient text
  "peer-placeholder-shown", // floating label input
  "--fl-accent", // arbitrary CSS-variable classes
  "@container", // navbar container queries
  "sr-only", // screen-reader text
  "motion-reduce", // reduced-motion variants
  "aria-disabled", // loading button busy state
];

function cssFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) return cssFiles(file);
    return file.endsWith(".css") ? [file] : [];
  });
}

let failed = false;
for (const [app, dir] of [
  ["vite-app", "dist"],
  ["next-app", ".next/static"],
]) {
  const css = cssFiles(path.join(root, app, dir))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  const missing = REQUIRED.filter((needle) => !css.includes(needle));

  if (missing.length) {
    failed = true;
    console.error(`✗ ${app}: missing CSS for ${missing.join(", ")}`);
  } else {
    console.log(`✓ ${app}: all ${REQUIRED.length} required utilities generated`);
  }
}

process.exit(failed ? 1 : 0);
