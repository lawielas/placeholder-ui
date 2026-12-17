import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Badge } from "./component";

describe("Badge", () => {
  it("shows its label; the dot is decorative", () => {
    const { container } = render(<Badge label="Live" dot="pulse" />);
    expect(screen.getByText("Live")).toBeInTheDocument();
    expect(container.querySelector("[aria-hidden='true']")).toBeInTheDocument();
    expect(container.querySelector(".animate-ping")).toHaveClass("motion-reduce:animate-none");
  });

  it("colors each style", () => {
    const { container, rerender } = render(<Badge variant="solid" color="#DC2626" textColor="#FFFFFF" />);
    expect(container.firstElementChild).toHaveStyle({ backgroundColor: "#DC2626", color: "#FFFFFF" });
    rerender(<Badge variant="soft" color="#047857" softColor="#D1FAE5" />);
    expect(container.firstElementChild).toHaveStyle({ backgroundColor: "#D1FAE5", color: "#047857" });
    rerender(<Badge variant="outline" color="#0369A1" />);
    expect(container.firstElementChild).toHaveStyle({ borderColor: "#0369A1", color: "#0369A1" });
  });

  it("has no dot by default", () => {
    const { container } = render(<Badge />);
    expect(container.querySelector("[aria-hidden='true']")).toBeNull();
  });
});
