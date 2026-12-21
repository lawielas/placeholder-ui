import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { UsageMeter } from "./component";

describe("UsageMeter", () => {
  it("is a meter named by its label, with the amount in words", () => {
    render(<UsageMeter label="Storage" value={4} max={10} unit="GB" animate={false} />);
    const meter = screen.getByRole("meter", { name: "Storage" });
    expect(meter).toHaveAttribute("aria-valuenow", "4");
    expect(meter).toHaveAttribute("aria-valuemax", "10");
    expect(meter).toHaveAttribute("aria-valuetext", "4 GB of 10 GB used, 40%");
    expect(screen.queryByText(/Running low|Almost full/)).not.toBeInTheDocument();
  });

  it("says the warning and danger levels in words, not only color", () => {
    const { rerender } = render(<UsageMeter value={8} max={10} warnAt={75} dangerAt={90} animate={false} />);
    expect(screen.getByText("Running low on space")).toBeInTheDocument();
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuetext", "8 GB of 10 GB used, 80%. Running low on space");

    rerender(<UsageMeter value={9.5} max={10} warnAt={75} dangerAt={90} animate={false} />);
    expect(screen.getByText("Almost full")).toBeInTheDocument();
  });

  it("tells the real amount over the limit, with the bar full", () => {
    const { container } = render(<UsageMeter value={12} max={10} unit="" animate={false} />);
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "10");
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuetext", "12 of 10 used, 120%. Almost full");
    expect((container.querySelector("[role=meter] > div") as HTMLElement).style.width).toBe("100%");
  });
});
