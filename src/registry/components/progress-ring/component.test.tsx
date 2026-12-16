import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProgressRing } from "./component";

describe("ProgressRing", () => {
  it("exposes its value as a labelled progress bar", () => {
    render(<ProgressRing value={40} label="Upload" />);
    const ring = screen.getByRole("progressbar", { name: "Upload" });
    expect(ring).toHaveAttribute("aria-valuenow", "40");
  });

  it("clamps out-of-range values", () => {
    render(<ProgressRing value={180} label="X" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  it("fills the arc in proportion to the value", () => {
    const { container } = render(<ProgressRing value={25} size={100} thickness={10} label="X" />);
    const arc = container.querySelectorAll("circle")[1];
    const circumference = 2 * Math.PI * 45;

    expect(Number(arc.getAttribute("stroke-dasharray"))).toBeCloseTo(circumference);
    expect(Number(arc.getAttribute("stroke-dashoffset"))).toBeCloseTo(circumference * 0.75);
  });

  it("uses a gradient only when enabled", () => {
    const { container, rerender } = render(<ProgressRing gradient label="X" />);
    expect(container.querySelector("linearGradient")).not.toBeNull();
    rerender(<ProgressRing gradient={false} label="X" />);
    expect(container.querySelector("linearGradient")).toBeNull();
  });
});
