import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SiteFooter } from "./component";

describe("SiteFooter", () => {
  it("gives each column a labelled navigation region with its links", () => {
    render(
      <SiteFooter
        columns={[
          { heading: "Product", links: [{ label: "Pricing", href: "/pricing" }, { label: "Docs", href: "/docs" }] },
          { heading: "Company", links: [{ label: "About", href: "/about" }] },
          { heading: "Empty", links: [] },
        ]}
        bottomLinks={[{ label: "Privacy", href: "/privacy" }]}
      />,
    );
    const product = screen.getByRole("navigation", { name: "Product" });
    expect(within(product).getByRole("link", { name: "Pricing" })).toHaveAttribute("href", "/pricing");
    expect(screen.queryByRole("navigation", { name: "Empty" })).not.toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Legal" })).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("turns unsafe links into #", () => {
    render(<SiteFooter columns={[{ heading: "Bad", links: [{ label: "Click", href: "javascript:alert(1)" }] }]} bottomLinks={[]} />);
    expect(screen.getByRole("link", { name: "Click" })).toHaveAttribute("href", "#");
  });

  it("shows the sample brand with a decorative mark", () => {
    const { container } = render(<SiteFooter />);
    expect(screen.getByText("Acme")).toBeInTheDocument();
    expect(container.querySelector("footer svg")).toHaveAttribute("aria-hidden", "true");
  });
});
