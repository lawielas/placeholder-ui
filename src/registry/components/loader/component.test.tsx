import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Loader } from "./component";

describe("Loader", () => {
  it("announces itself as a status with its label", () => {
    render(<Loader label="Fetching data" />);
    expect(screen.getByRole("status")).toHaveTextContent("Fetching data");
    expect(screen.getByText("Fetching data")).toHaveClass("sr-only");
  });

  it("can show the label visibly", () => {
    render(<Loader label="Loading" showLabel />);
    expect(screen.getByText("Loading")).not.toHaveClass("sr-only");
  });

  it.each(["spinner", "dots", "pulse", "orbit", "ping"] as const)("renders the %s style", (variant) => {
    const { container } = render(<Loader variant={variant} speed={1200} />);
    const animated = container.querySelector<HTMLElement>("[class*='animate-']")!;
    expect(animated).not.toBeNull();
    expect(animated.style.animationDuration).toBe("1200ms");
  });
});
