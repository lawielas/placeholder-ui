import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Breadcrumb } from "./component";

describe("Breadcrumb", () => {
  it("is a labelled nav with an ordered list", () => {
    render(<Breadcrumb labels={["Home", "Docs", "Install"]} />);

    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    const list = within(nav).getByRole("list");
    expect(list.tagName).toBe("OL");
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  });

  it("links every crumb except the current page", () => {
    render(<Breadcrumb labels={["Home", "Docs", "Install"]} />);

    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual(["Home", "Docs"]);
    expect(screen.getByText("Install")).toHaveAttribute("aria-current", "page");
  });

  it("uses real items when provided", () => {
    render(
      <Breadcrumb
        items={[
          { label: "Shop", href: "/shop" },
          { label: "Shoes", href: "/shop/shoes" },
          { label: "Runner" },
        ]}
      />,
    );

    expect(screen.getByRole("link", { name: "Shop" })).toHaveAttribute("href", "/shop");
    expect(screen.getByRole("link", { name: "Shoes" })).toHaveAttribute("href", "/shop/shoes");
  });

  it("hides separators and icons from assistive tech", () => {
    const { container } = render(<Breadcrumb labels={["A", "B"]} separator="slash" />);
    for (const decoration of container.querySelectorAll("svg, span[aria-hidden]")) {
      expect(decoration).toHaveAttribute("aria-hidden", "true");
    }
  });
});
