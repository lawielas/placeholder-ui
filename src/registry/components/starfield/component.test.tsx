import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Starfield } from "./component";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function mockCanvas() {
  const context = {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    fillStyle: "",
    strokeStyle: "",
    globalAlpha: 1,
    lineWidth: 1,
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  return context;
}

describe("Starfield", () => {
  it("keeps the canvas decorative and the heading readable", () => {
    const { container } = render(<Starfield heading="Night sky" />);
    expect(screen.getByText("Night sky")).toBeInTheDocument();
    expect(container.querySelector("canvas")).toHaveAttribute("aria-hidden", "true");
  });

  it("draws one still frame of every star with reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const raf = vi.spyOn(window, "requestAnimationFrame");
    const context = mockCanvas();

    render(<Starfield starCount={50} shootingStars={false} />);

    expect(context.arc).toHaveBeenCalledTimes(50);
    expect(raf).not.toHaveBeenCalled();
  });

  it("keeps animating when motion is allowed", () => {
    const raf = vi.spyOn(window, "requestAnimationFrame").mockReturnValue(1);
    mockCanvas();

    render(<Starfield starCount={20} />);
    expect(raf).toHaveBeenCalled();
  });

  it("can hide the nebula", () => {
    const { container, rerender } = render(<Starfield nebula />);
    expect(container.querySelectorAll("[aria-hidden='true']")).toHaveLength(2);

    rerender(<Starfield nebula={false} />);
    expect(container.querySelectorAll("[aria-hidden='true']")).toHaveLength(1);
  });
});
