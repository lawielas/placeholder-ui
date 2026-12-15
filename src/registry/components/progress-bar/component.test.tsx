import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProgressBar } from "./component";

describe("ProgressBar", () => {
  it("exposes its value and visible label", () => {
    render(<ProgressBar label="Uploading" value={40} />);

    const bar = screen.getByRole("progressbar", { name: "Uploading" });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
  });

  it("keeps an accessible name when the label is hidden", () => {
    render(<ProgressBar label="Syncing" showLabel={false} />);
    expect(screen.getByRole("progressbar", { name: "Syncing" })).toBeInTheDocument();
  });

  it("clamps values outside 0–100", () => {
    const { rerender } = render(<ProgressBar value={150} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");

    rerender(<ProgressBar value={-20} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });

  it("sizes the fill to the value", () => {
    render(<ProgressBar value={25} />);
    const fill = screen.getByRole("progressbar").firstElementChild as HTMLElement;
    expect(fill.style.width).toBe("25%");
  });
});
