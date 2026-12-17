import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StatusIndicator } from "./component";

describe("StatusIndicator", () => {
  it("carries the meaning in the label; the dot is decorative", () => {
    const { container } = render(<StatusIndicator label="Major outage" />);
    expect(screen.getByText("Major outage")).toBeInTheDocument();
    expect(container.querySelector("[aria-hidden='true']")).toBeInTheDocument();
  });

  it("pulses unless reduced motion, and can stay still", () => {
    const { container, rerender } = render(<StatusIndicator pulse />);
    expect(container.querySelector(".animate-ping")).toHaveClass("motion-reduce:animate-none");
    rerender(<StatusIndicator pulse={false} />);
    expect(container.querySelector(".animate-ping")).toBeNull();
  });

  it("only draws the pill in the pill style", () => {
    const { container, rerender } = render(<StatusIndicator variant="pill" backgroundColor="#F0FDF4" />);
    expect(container.firstElementChild).toHaveClass("rounded-full");
    rerender(<StatusIndicator variant="plain" />);
    expect(container.firstElementChild).not.toHaveClass("rounded-full");
  });
});
