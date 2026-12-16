import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NeonButton } from "./component";

describe("NeonButton", () => {
  it("renders a named button with a neon tube border", () => {
    render(<NeonButton label="Enter" neonColor="#22D3EE" borderWidth={2} />);
    const button = screen.getByRole("button", { name: "Enter" });

    expect(button).toHaveAttribute("type", "button");
    expect(button.style.border).toContain("2px solid");
    expect(button.style.getPropertyValue("--neon-hot")).toContain("#22D3EE");
  });

  it("can turn off uppercase", () => {
    const { rerender } = render(<NeonButton label="Go" />);
    expect(screen.getByRole("button")).toHaveClass("uppercase");
    rerender(<NeonButton label="Go" uppercase={false} />);
    expect(screen.getByRole("button")).not.toHaveClass("uppercase");
  });
});
