import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BokehLights } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
});

describe("BokehLights", () => {
  it("places the same lights on every render, no bigger than the largest size", () => {
    const first = render(<BokehLights count={12} maxSize={80} softness={3} />);
    const lights = [...first.container.querySelectorAll<HTMLElement>("[data-bokeh]")];
    const positions = lights.map((light) => `${light.style.left} ${light.style.top}`);
    first.unmount();

    const second = render(<BokehLights count={12} maxSize={80} softness={3} />);
    const again = [...second.container.querySelectorAll<HTMLElement>("[data-bokeh]")];
    expect(again.map((light) => `${light.style.left} ${light.style.top}`)).toEqual(positions);
    expect(lights).toHaveLength(12);
    lights.forEach((light) => {
      expect(light).toHaveAttribute("aria-hidden", "true");
      expect(parseFloat(light.style.width)).toBeLessThanOrEqual(80);
      expect(light.style.filter).toBe("blur(3px)");
    });
  });

  it("floats every light and stops on unmount", () => {
    const cancel = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: vi.fn(() => ({ cancel })) });

    const { unmount } = render(<BokehLights count={8} />);
    expect(HTMLElement.prototype.animate).toHaveBeenCalledTimes(8);
    unmount();
    expect(cancel).toHaveBeenCalledTimes(8);
  });
});
