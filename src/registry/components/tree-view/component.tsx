"use client";

import { useRef, useState, type ComponentPropsWithoutRef, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";

import { Icon } from "../../shared/parts/icon";

export type TreeViewConfig = {
  label: string;
  paths: string[];
  openLevels: number;
  showIcons: boolean;
  showLines: boolean;
  indent: number;
  width: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const treeViewDefaults: TreeViewConfig = {
  // @pui-defaults-start
  label: "Project files",
  paths: [
    "src/app/layout.tsx",
    "src/app/page.tsx",
    "src/components/ui/button.tsx",
    "src/components/ui/dialog.tsx",
    "src/components/header.tsx",
    "src/lib/dates.ts",
    "public/logo.svg",
    "package.json",
    "README.md",
  ],
  openLevels: 2,
  showIcons: true,
  showLines: true,
  indent: 18,
  width: 320,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#1D4ED8",
  borderColor: "#D6D3D1",
  borderRadius: 14,
  // @pui-defaults-end
};

type TreeViewProps = Partial<TreeViewConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "onSelect"> & {
    /** Called with the full path, like "src/app/page.tsx". */
    onSelect?: (path: string) => void;
  };

type Node = { name: string; path: string; children: Node[] };

/** "a/b.ts", "a/c.ts" → a folder with two files; folders first, then by name. */
function build(paths: string[]) {
  const root: Node = { name: "", path: "", children: [] };
  for (const path of paths) {
    let parent = root;
    for (const name of path
      .split("/")
      .map((part) => part.trim())
      .filter(Boolean)) {
      const full = parent.path ? `${parent.path}/${name}` : name;
      let node = parent.children.find((child) => child.path === full);
      if (!node) parent.children.push((node = { name, path: full, children: [] }));
      parent = node;
    }
  }
  const sort = (nodes: Node[]) => {
    nodes.sort((a, b) => Number(b.children.length > 0) - Number(a.children.length > 0) || a.name.localeCompare(b.name, "en"));
    nodes.forEach((node) => sort(node.children));
  };
  sort(root.children);
  return root.children;
}

const FOLDER = "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z";
const FILE = "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4";

/**
 * Nested items from a plain list of paths (the WAI-ARIA tree pattern). One
 * Tab stop: Up and Down move, Right opens or goes in, Left closes or goes
 * out, Home and End jump, and typing finds an item by its first letters.
 */
export function TreeView({
  label = treeViewDefaults.label,
  paths = treeViewDefaults.paths,
  openLevels = treeViewDefaults.openLevels,
  showIcons = treeViewDefaults.showIcons,
  showLines = treeViewDefaults.showLines,
  indent = treeViewDefaults.indent,
  width = treeViewDefaults.width,
  surfaceColor = treeViewDefaults.surfaceColor,
  textColor = treeViewDefaults.textColor,
  mutedColor = treeViewDefaults.mutedColor,
  accentColor = treeViewDefaults.accentColor,
  borderColor = treeViewDefaults.borderColor,
  borderRadius = treeViewDefaults.borderRadius,
  onSelect,
  className = "",
  style,
  ...props
}: TreeViewProps) {
  const treeRef = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  // Only what the visitor opened or closed; the rest follows openLevels.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);

  const tree = build(paths);
  const isOpen = (node: Node) => toggled[node.path] ?? node.path.split("/").length <= openLevels;
  const visible: { node: Node; parent: Node | null }[] = [];
  const walk = (nodes: Node[], parent: Node | null) =>
    nodes.forEach((node) => {
      visible.push({ node, parent });
      if (node.children.length && isOpen(node)) walk(node.children, node);
    });
  walk(tree, null);
  // The one Tab stop: where people were, or the first item if that's gone.
  const stop = visible.some((item) => item.node.path === focused) ? focused : (visible[0]?.node.path ?? null);

  const focus = (path: string | undefined) => {
    if (path === undefined) return;
    setFocused(path);
    treeRef.current?.querySelector<HTMLElement>(`[data-path="${CSS.escape(path)}"]`)?.focus();
  };
  const toggle = (node: Node, open = !isOpen(node)) => setToggled({ ...toggled, [node.path]: open });

  function choose(node: Node) {
    if (node.children.length) return toggle(node);
    setSelected(node.path);
    onSelect?.(node.path);
  }

  function onKeyDown(event: KeyboardEvent) {
    const index = visible.findIndex((item) => item.node.path === stop);
    const item = visible[index];
    if (!item || event.altKey || event.ctrlKey || event.metaKey) return;
    const { node, parent } = item;
    const folder = node.children.length > 0;
    if (event.key === "ArrowDown") focus(visible[index + 1]?.node.path);
    else if (event.key === "ArrowUp") focus(visible[index - 1]?.node.path);
    else if (event.key === "Home") focus(visible[0].node.path);
    else if (event.key === "End") focus(visible[visible.length - 1].node.path);
    else if (event.key === "ArrowRight") {
      if (folder && !isOpen(node)) toggle(node, true);
      else if (folder) focus(node.children[0].path);
    } else if (event.key === "ArrowLeft") {
      if (folder && isOpen(node)) toggle(node, false);
      else focus(parent?.path);
    } else if (event.key === "Enter" || event.key === " ") choose(node);
    else if (event.key.length === 1) {
      const search = typed.current;
      search.text = event.timeStamp - search.at > 600 ? event.key : search.text + event.key;
      search.at = event.timeStamp;
      const from = search.text.length === 1 ? index + 1 : index;
      const order = [...visible.slice(from), ...visible.slice(0, from)];
      focus(order.find((other) => other.node.name.toLowerCase().startsWith(search.text.toLowerCase()))?.node.path);
    } else return;
    event.preventDefault();
  }

  const render = (nodes: Node[], depth: number) =>
    nodes.map((node) => {
      const folder = node.children.length > 0;
      const open = folder && isOpen(node);
      const chosen = selected === node.path;
      return (
        <li
          key={node.path}
          role="treeitem"
          data-path={node.path}
          aria-label={node.name}
          aria-expanded={folder ? open : undefined}
          aria-selected={chosen}
          tabIndex={node.path === stop ? 0 : -1}
          onFocus={(event) => {
            // However it got focus (a screen reader can do it too), the keys start from here.
            event.stopPropagation();
            setFocused(node.path);
          }}
          onClick={(event: MouseEvent) => {
            event.stopPropagation();
            setFocused(node.path);
            choose(node);
          }}
          className="outline-none focus-visible:[&>div]:outline-2 focus-visible:[&>div]:-outline-offset-2 focus-visible:[&>div]:outline-[var(--tv-accent)]"
        >
          <div
            className="relative flex min-h-8 cursor-pointer items-center gap-2 pr-2 text-sm hover:bg-[var(--tv-soft)]"
            style={{
              paddingLeft: 6 + depth * indent,
              borderRadius: Math.min(borderRadius, 8),
              backgroundColor: chosen ? "var(--tv-soft)" : undefined,
              fontWeight: chosen ? 600 : undefined,
            }}
          >
            {showLines &&
              Array.from({ length: depth }, (_, level) => (
                <span
                  key={level}
                  aria-hidden="true"
                  className="absolute inset-y-0 w-px"
                  style={{ left: 13 + level * indent, backgroundColor: borderColor }}
                />
              ))}
            <span
              className={`shrink-0 transition-transform motion-reduce:transition-none ${open ? "rotate-90" : ""} ${folder ? "" : "invisible"}`}
              style={{ color: mutedColor }}
            >
              <Icon d="m9 18 6-6-6-6" className="size-3.5" />
            </span>
            {showIcons && (
              <span className="shrink-0" style={{ color: folder ? accentColor : mutedColor }}>
                <Icon d={folder ? FOLDER : FILE} className="size-4" />
              </span>
            )}
            <span className="truncate">{node.name}</span>
          </div>
          {open && (
            <ul role="group" className="m-0 list-none p-0">
              {render(node.children, depth + 1)}
            </ul>
          )}
        </li>
      );
    });

  return (
    <div
      {...props}
      className={`w-full border p-2 ${className}`}
      style={
        {
          maxWidth: width,
          backgroundColor: surfaceColor,
          color: textColor,
          borderColor,
          borderRadius,
          "--tv-accent": accentColor,
          "--tv-soft": `color-mix(in srgb, ${accentColor} 10%, transparent)`,
          ...style,
        } as CSSProperties
      }
    >
      <ul ref={treeRef} role="tree" aria-label={label} onKeyDown={onKeyDown} className="m-0 list-none p-0">
        {render(tree, 0)}
      </ul>
    </div>
  );
}
