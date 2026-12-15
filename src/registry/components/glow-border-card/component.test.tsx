import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GlowBorderCard } from "./component";

describe("GlowBorderCard", () => {
  it("renders its content inside the border", () => {
    render(<GlowBorderCard heading="Neon" text="Bright" />);
    expect(screen.getByRole("heading", { name: "Neon" })).toBeInTheDocument();
    expect(screen.getByText("Bright")).toBeInTheDocument();
  });

  it("uses the border width as the frame thickness", () => {
    render(<GlowBorderCard heading="Neon" borderWidth={4} />);
    const frame = screen.getByRole("heading").parentElement!.parentElement!;
    expect(frame.style.padding).toBe("4px");
  });

  it("only renders the outer glow when enabled", () => {
    const { container, rerender } = render(<GlowBorderCard glow={20} />);
    expect(container.querySelectorAll("[data-spin]")).toHaveLength(2);

    rerender(<GlowBorderCard glow={0} />);
    expect(container.querySelectorAll("[data-spin]")).toHaveLength(1);
  });
});
