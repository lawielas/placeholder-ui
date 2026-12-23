import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LiquidBlobs } from "./component";

describe("LiquidBlobs", () => {
  it("draws the chosen number of blobs through one goo filter", () => {
    const { container } = render(<LiquidBlobs blobCount={4} gooeyness={9} />);
    const svg = container.querySelector("svg")!;

    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll("[data-blob]")).toHaveLength(4);
    const filter = svg.querySelector("filter")!;
    expect(filter.querySelector("feGaussianBlur")).toHaveAttribute("stdDeviation", "9");
    expect(svg.querySelector("g[filter]")).toHaveAttribute("filter", `url(#${filter.id})`);
  });

  it("adds the top and bottom pools only when asked", () => {
    const { container, rerender } = render(<LiquidBlobs pools />);
    expect(container.querySelectorAll("ellipse")).toHaveLength(2);
    rerender(<LiquidBlobs pools={false} />);
    expect(container.querySelectorAll("ellipse")).toHaveLength(0);
  });

  it("gives every instance its own filter id", () => {
    const { container } = render(
      <>
        <LiquidBlobs />
        <LiquidBlobs />
      </>,
    );
    const ids = [...container.querySelectorAll("filter")].map((filter) => filter.id);
    expect(new Set(ids).size).toBe(2);
    expect(screen.getAllByText("Liquid Blobs")).toHaveLength(2);
  });
});
