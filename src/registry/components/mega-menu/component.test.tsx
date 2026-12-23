import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MegaMenu } from "./component";

describe("MegaMenu", () => {
  it("opens a panel of links with its button and closes it with Escape", () => {
    render(<MegaMenu openOnHover={false} />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    const product = within(nav).getByRole("button", { name: "Product" });

    expect(product).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(product);
    expect(product).toHaveAttribute("aria-expanded", "true");
    const panel = screen.getByRole("region", { name: "Product" });
    expect(within(panel).getByRole("link", { name: "Analytics" })).toHaveAttribute("href", "/analytics");
    expect(within(panel).getByRole("link", { name: "All of Product" })).toHaveAttribute("href", "/product");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(product).toHaveAttribute("aria-expanded", "false");
    expect(product).toHaveFocus();
  });

  it("shows one panel at a time", () => {
    render(<MegaMenu openOnHover={false} />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    fireEvent.click(within(nav).getByRole("button", { name: "Product" }));
    fireEvent.click(within(nav).getByRole("button", { name: "Solutions" }));

    expect(within(nav).getByRole("button", { name: "Product" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("region", { name: "Product" })).toBeNull();
    expect(screen.getByRole("region", { name: "Solutions" })).toBeInTheDocument();
  });

  it("opens on hover, and a click then keeps it open", () => {
    render(<MegaMenu />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    const resources = within(nav).getByRole("button", { name: "Resources" });

    fireEvent.mouseEnter(resources.parentElement!);
    expect(resources).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(resources);
    expect(resources).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(resources);
    expect(resources).toHaveAttribute("aria-expanded", "false");
  });

  it("items without links are plain links", () => {
    render(<MegaMenu />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "Pricing" })).toHaveAttribute("href", "/pricing");
  });

  it("opens a labelled search form", () => {
    render(<MegaMenu />);
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    const search = screen.getByRole("search");
    expect(within(search).getByRole("searchbox", { name: "Search Acme" })).toHaveFocus();
  });

  it("has a phone menu with expandable sections", () => {
    render(<MegaMenu />);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const mobile = screen.getByRole("navigation", { name: "Main mobile" });
    const section = within(mobile).getByRole("button", { name: "Solutions" });

    fireEvent.click(section);
    expect(section).toHaveAttribute("aria-expanded", "true");
    expect(within(mobile).getByRole("link", { name: "Enterprise" })).toBeVisible();
  });
});
