import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PatternBackground } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
});

const PATTERNS = ["stripes", "checks", "zigzag", "waves", "plus", "triangles", "rings"] as const;

describe("PatternBackground", () => {
  it.each(PATTERNS)("draws %s from an SVG tile in the pattern color", (pattern) => {
    const { container } = render(<PatternBackground pattern={pattern} size={40} patternColor="#123456" />);
    const layer = container.querySelector<HTMLElement>("[data-pattern]")!;

    expect(layer).toHaveAttribute("aria-hidden", "true");
    expect(layer.style.backgroundSize).toBe("40px 40px");
    const svg = decodeURIComponent(layer.style.backgroundImage);
    expect(svg).toContain("width='40'");
    expect(svg).toContain("#123456");
  });

  it("fades the edges only when asked", () => {
    const { container, rerender } = render(<PatternBackground fade />);
    const layer = () => container.querySelector<HTMLElement>("[data-pattern]")!;
    expect(layer().style.maskImage).toContain("radial-gradient");
    rerender(<PatternBackground fade={false} />);
    expect(layer().style.maskImage).toBe("");
  });

  it("drifts exactly one tile per cycle, so the loop is seamless", () => {
    const cancel = vi.fn();
    const animate = vi.fn(() => ({ cancel }));
    Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });

    const { unmount } = render(<PatternBackground animate size={24} speed={3} />);
    expect(animate).toHaveBeenCalledWith(
      [{ backgroundPosition: "0px 0px" }, { backgroundPosition: "24px 24px" }],
      expect.objectContaining({ duration: 3000, iterations: Infinity }),
    );
    unmount();
    expect(cancel).toHaveBeenCalled();
  });
});
