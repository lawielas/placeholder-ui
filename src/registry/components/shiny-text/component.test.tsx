import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ShinyText } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
});

describe("ShinyText", () => {
  it("renders readable text in the chosen element", () => {
    render(<ShinyText as="h3" text="Polished" />);
    expect(screen.getByRole("heading", { level: 3, name: "Polished" })).toHaveClass("bg-clip-text");
  });

  it("sweeps the sheen with the Web Animations API", () => {
    const cancel = vi.fn();
    const animate = vi.fn(() => ({ cancel }));
    Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });

    const { unmount } = render(<ShinyText speed={2000} />);
    expect(animate).toHaveBeenCalledWith(expect.any(Array), expect.objectContaining({ duration: 2000, iterations: Infinity }));

    unmount();
    expect(cancel).toHaveBeenCalled();
  });

  it("parks the sheen off the text when not animating", () => {
    render(<ShinyText text="Still" animate={false} />);
    expect(screen.getByText("Still").style.backgroundPosition).toBe("-50% 0px");
  });
});
