/**
 * Builds the studio's icon catalog from Lucide (ISC license, lucide.dev).
 *
 * Every icon becomes one SVG path, so a component can draw any icon with a
 * single <path d={icon} /> and copied code carries only the icons people
 * picked. Lucide icons are 24×24 outlines: stroke 2, round caps and joins,
 * no fill. Circles, rectangles, lines and polylines are converted to path
 * commands; the drawing is identical.
 *
 * Output: src/studio/icons/catalog.generated.json (gitignored).
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

type Attrs = Record<string, string | number>;
type IconNode = [string, Attrs][];

const ROOT = path.resolve(import.meta.dirname, "..");
const LUCIDE = path.join(ROOT, "node_modules/lucide-static");

const n = (value: string | number | undefined) => Number(value ?? 0);
const f = (value: number) => String(Number(value.toFixed(3)));

function rectPath(a: Attrs) {
  const [x, y, w, h] = [n(a.x), n(a.y), n(a.width), n(a.height)];
  let rx = n(a.rx ?? a.ry);
  let ry = n(a.ry ?? a.rx);
  rx = Math.min(rx, w / 2);
  ry = Math.min(ry, h / 2);
  if (!rx || !ry) return `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
  return (
    `M${f(x + rx)} ${f(y)}h${f(w - 2 * rx)}a${f(rx)} ${f(ry)} 0 0 1 ${f(rx)} ${f(ry)}` +
    `v${f(h - 2 * ry)}a${f(rx)} ${f(ry)} 0 0 1 ${f(-rx)} ${f(ry)}` +
    `h${f(2 * rx - w)}a${f(rx)} ${f(ry)} 0 0 1 ${f(-rx)} ${f(-ry)}` +
    `v${f(2 * ry - h)}a${f(rx)} ${f(ry)} 0 0 1 ${f(rx)} ${f(-ry)}Z`
  );
}

function ellipsePath(cx: number, cy: number, rx: number, ry: number) {
  return `M${f(cx - rx)} ${f(cy)}a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0Z`;
}

function pointsPath(points: string, close: boolean) {
  const values = points.trim().split(/[\s,]+/).map(Number);
  const pairs = [];
  for (let i = 0; i + 1 < values.length; i += 2) pairs.push(`${f(values[i])} ${f(values[i + 1])}`);
  return `M${pairs.join("L")}${close ? "Z" : ""}`;
}

const NUMBER = String.raw`[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?`;

/**
 * A path's first "m" is absolute on its own, but not once paths are joined
 * into one: rewrite it as "M x y", and any extra pairs after it (implicit
 * relative line-tos) as an explicit "l".
 */
function absoluteStart(d: string) {
  const match = new RegExp(String.raw`^\s*m\s*(${NUMBER})[\s,]*(${NUMBER})`).exec(d);
  if (!match) return d;
  const rest = d.slice(match[0].length).replace(/^[\s,]+/, "");
  return `M${match[1]} ${match[2]}${/^[+\-.\d]/.test(rest) ? `l${rest}` : rest}`;
}

export function toPath(node: IconNode): string {
  return node
    .map(([tag, a]) => {
      switch (tag) {
        case "path":
          return absoluteStart(String(a.d));
        case "circle":
          return ellipsePath(n(a.cx), n(a.cy), n(a.r), n(a.r));
        case "ellipse":
          return ellipsePath(n(a.cx), n(a.cy), n(a.rx), n(a.ry));
        case "rect":
          return rectPath(a);
        case "line":
          return `M${f(n(a.x1))} ${f(n(a.y1))}L${f(n(a.x2))} ${f(n(a.y2))}`;
        case "polyline":
          return pointsPath(String(a.points), false);
        case "polygon":
          return pointsPath(String(a.points), true);
        default:
          throw new Error(`Unknown SVG element in Lucide icon: ${tag}`);
      }
    })
    .join("");
}

const nodes: Record<string, IconNode> = JSON.parse(await readFile(path.join(LUCIDE, "icon-nodes.json"), "utf8"));
const tags: Record<string, string[]> = JSON.parse(await readFile(path.join(LUCIDE, "tags.json"), "utf8"));

const catalog = Object.entries(nodes)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([name, node]) => ({ n: name, d: toPath(node), t: (tags[name] ?? []).join(" ") }));

// The folder holds only generated files, so a fresh checkout doesn't have it.
const OUT_DIR = path.join(ROOT, "src/studio/icons");
await mkdir(OUT_DIR, { recursive: true });
await writeFile(path.join(OUT_DIR, "catalog.generated.json"), JSON.stringify(catalog));
console.log(`Icons built: ${catalog.length} from Lucide`);
