import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HeroSection } from "./component";

describe("HeroSection", () => {
  it("renders the headline at the chosen level, with the highlight inside it", () => {
    render(<HeroSection headline="Build faster today" highlight="faster" headingLevel="h2" />);
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveTextContent("Build faster today");
    expect(screen.getByText("faster").tagName).toBe("SPAN");
  });

  it("shows the headline as-is when the highlight isn't in it", () => {
    render(<HeroSection headline="Build faster" highlight="nowhere" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Build faster");
  });

  it("links both calls to action and hides empty ones", () => {
    const { rerender } = render(<HeroSection primaryLabel="Start" primaryHref="/signup" secondaryLabel="Docs" secondaryHref="/docs" />);
    expect(screen.getByRole("link", { name: "Start" })).toHaveAttribute("href", "/signup");
    expect(screen.getByRole("link", { name: /Docs/ })).toHaveAttribute("href", "/docs");

    rerender(<HeroSection secondaryLabel="" badge="" proof="" />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("keeps the product preview out of the accessibility tree", () => {
    const { container } = render(<HeroSection layout="split" />);
    expect(container.querySelector('[aria-hidden="true"].shadow-xl')).not.toBeNull();
  });
});
