import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { TreeView } from "./component";

// jsdom doesn't have it; every browser does.
beforeAll(() => vi.stubGlobal("CSS", { escape: (text: string) => text }));

const paths = ["b.txt", "src/app/page.tsx", "src/lib.ts", "a.txt"];
const names = () => screen.getAllByRole("treeitem").map((item) => item.textContent);
const key = (name: string) => fireEvent.keyDown(document.activeElement!, { key: name });

describe("TreeView", () => {
  it("builds folders from paths, folders first", () => {
    render(<TreeView paths={paths} openLevels={1} />);
    expect(names()).toEqual(["src", "app", "lib.ts", "a.txt", "b.txt"]);
    expect(screen.getByRole("treeitem", { name: "src" })).toHaveAttribute("aria-expanded", "true");
    const lib = screen.getByRole("treeitem", { name: "lib.ts" });
    expect(["level", "posinset", "setsize"].map((name) => lib.getAttribute(`aria-${name}`))).toEqual(["2", "2", "2"]);
    expect(screen.getByRole("treeitem", { name: "a.txt" })).not.toHaveAttribute("aria-expanded");
  });

  it("moves, opens and closes with the arrow keys", () => {
    render(<TreeView paths={paths} openLevels={0} />);
    screen.getByRole("treeitem", { name: "src" }).focus();
    key("ArrowRight");
    key("ArrowRight");
    expect(screen.getByRole("treeitem", { name: "app" })).toHaveFocus();
    key("ArrowLeft");
    expect(screen.getByRole("treeitem", { name: "src" })).toHaveFocus();
    key("ArrowLeft");
    expect(names()).toEqual(["src", "a.txt", "b.txt"]);
    key("End");
    expect(screen.getByRole("treeitem", { name: "b.txt" })).toHaveFocus();
    key("a");
    expect(screen.getByRole("treeitem", { name: "a.txt" })).toHaveFocus();
    expect(screen.getAllByRole("treeitem").filter((item) => item.tabIndex === 0)).toHaveLength(1);
  });

  it("chooses files, with their full path", () => {
    const onSelect = vi.fn();
    render(<TreeView paths={paths} openLevels={3} onSelect={onSelect} />);
    fireEvent.click(screen.getByText("page.tsx"));
    expect(onSelect).toHaveBeenCalledWith("src/app/page.tsx");
    expect(screen.getByRole("treeitem", { name: "page.tsx" })).toHaveAttribute("aria-selected", "true");
  });
});
