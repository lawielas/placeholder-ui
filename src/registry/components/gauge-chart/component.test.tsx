import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GaugeChart } from "./component";

describe("GaugeChart", () => {
  it("is a meter that says its value and what it means", () => {
    render(<GaugeChart label="Disk" value={68} />);
    const meter = screen.getByRole("meter", { name: "Disk" });
    expect(meter).toHaveAttribute("aria-valuenow", "68");
    expect(meter).toHaveAttribute("aria-valuetext", "68%, Filling up");
  });

  it("stays on the scale but shows the real number", () => {
    render(<GaugeChart value={130} />);
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuetext", "130%, Almost full");
  });

  it("works without zones and with a scale of zero length", () => {
    const { container } = render(<GaugeChart zones={[]} min={5} max={5} value={5} />);
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });
});
