import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LightRays } from "./component";

describe("LightRays", () => {
  it("fans out the chosen number of rays", () => {
    const { container } = render(<LightRays rayCount={12} rayWidth={50} shimmer={false} />);
    const layers = container.querySelectorAll<HTMLElement>("[data-rays]");

    expect(layers).toHaveLength(1);
    expect(layers[0]).toHaveAttribute("aria-hidden", "true");
    // 360 / 12 = 30° per ray, half of it lit.
    expect(layers[0].style.background).toContain("transparent 15deg, transparent 30deg");
  });

  it("adds a second, counter-turning layer for shimmer", () => {
    const { container } = render(<LightRays shimmer />);
    expect(container.querySelectorAll("[data-rays]")).toHaveLength(2);
  });

  it("moves the light source", () => {
    const { container } = render(<LightRays origin="top-left" />);
    const layer = container.querySelector<HTMLElement>("[data-rays]")!;
    expect(layer.style.left).toBe("0%");
    expect(layer.style.top).toBe("0%");
  });
});
