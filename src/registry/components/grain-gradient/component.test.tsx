import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GrainGradient } from "./component";

describe("GrainGradient", () => {
  it("overlays SVG noise at the chosen strength and size", () => {
    const { container } = render(<GrainGradient grain={50} grainSize="coarse" />);
    const overlay = container.querySelector<HTMLElement>("[aria-hidden='true']")!;
    const image = decodeURIComponent(overlay.style.backgroundImage);

    expect(image).toContain("feTurbulence");
    expect(image).toContain("baseFrequency='0.45'");
    expect(overlay.style.opacity).toBe("0.5");
  });

  it("drops the overlay when grain is 0", () => {
    const { container } = render(<GrainGradient grain={0} />);
    expect(container.querySelector("[aria-hidden='true']")).toBeNull();
  });

  it("supports linear and radial gradients", () => {
    const { rerender } = render(<GrainGradient heading="G" type="linear" angle={45} />);
    const root = () => screen.getByText("G").closest("div.isolate") as HTMLElement;
    expect(root().style.background).toContain("linear-gradient(45deg");

    rerender(<GrainGradient heading="G" type="radial" />);
    expect(root().style.background).toContain("radial-gradient");
  });
});
