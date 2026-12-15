import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AnimatedCounter } from "./component";

afterEach(() => vi.unstubAllGlobals());

describe("AnimatedCounter", () => {
  it("gives screen readers the final, formatted value", () => {
    render(<AnimatedCounter value={1234.5} prefix="$" decimals={2} label="Sales" />);

    expect(screen.getByText("$1,234.50")).toHaveClass("sr-only");
    expect(screen.getByText("Sales")).toBeInTheDocument();
  });

  it("respects the separator and suffix", () => {
    render(<AnimatedCounter value={120000} prefix="" suffix="+" separator={false} />);
    expect(screen.getByText("120000+")).toHaveClass("sr-only");
  });

  it("resets the visual digits to zero before counting", () => {
    const { container } = render(<AnimatedCounter value={500} prefix="" startOnView={false} />);
    const visual = container.querySelector("[aria-hidden='true']")!;
    // jsdom runs no animation frames here, so the start value is visible.
    expect(visual.textContent).toBe("0");
  });

  it("shows the final value immediately with reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const { container } = render(<AnimatedCounter value={500} prefix="" />);
    expect(container.querySelector("[aria-hidden='true']")!.textContent).toBe("500");
  });
});
