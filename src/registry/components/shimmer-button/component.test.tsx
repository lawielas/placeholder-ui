import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ShimmerButton } from "./component";

describe("ShimmerButton", () => {
  it("is a named type=button with a decorative shimmer", () => {
    render(<ShimmerButton label="Go" />);
    const button = screen.getByRole("button", { name: "Go" });

    expect(button).toHaveAttribute("type", "button");
    expect(button.querySelector("[aria-hidden='true']")).not.toBeNull();
  });

  it("animates with the Web Animations API and stops on unmount", () => {
    const cancel = vi.fn();
    const animate = vi.fn(() => ({ cancel }));
    Object.defineProperty(HTMLElement.prototype, "animate", {
      configurable: true,
      value: animate,
    });

    const { unmount } = render(<ShimmerButton duration={2000} />);
    expect(animate).toHaveBeenCalledWith(expect.any(Array), expect.objectContaining({ duration: 2000 }));

    unmount();
    expect(cancel).toHaveBeenCalled();
    delete (HTMLElement.prototype as { animate?: unknown }).animate;
  });

  it("does not animate when reduced motion is preferred", () => {
    const animate = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });
    const matchMedia = vi.fn(() => ({ matches: true }));
    vi.stubGlobal("matchMedia", matchMedia);

    render(<ShimmerButton />);

    expect(animate).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
    delete (HTMLElement.prototype as { animate?: unknown }).animate;
  });
});
