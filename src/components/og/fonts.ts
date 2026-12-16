import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Display font for social images (static WOFF: Satori can't use variable
 * fonts or WOFF2). Literal paths let Next.js trace the files into the
 * deployed function; next.config.ts also includes them explicitly.
 * Read once per module, as the files never change.
 */
const semibold = readFile(join(process.cwd(), "assets/fonts/BricolageGrotesque-SemiBold.woff"));
const bold = readFile(join(process.cwd(), "assets/fonts/BricolageGrotesque-Bold.woff"));

export async function ogFonts() {
  return [
    { name: "Bricolage Grotesque", data: await semibold, weight: 600 as const, style: "normal" as const },
    { name: "Bricolage Grotesque", data: await bold, weight: 700 as const, style: "normal" as const },
  ];
}
