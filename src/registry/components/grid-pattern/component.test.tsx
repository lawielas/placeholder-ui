import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GridPattern } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
});

const cellPositions = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>("[data-cell]")].map((cell) => `${cell.style.left},${cell.style.top}`);

describe("GridPattern", () => {
  it("shows the heading or your children on top", () => {
    const { rerender } = render(<GridPattern heading="Hello grid" />);
    expect(screen.getByText("Hello grid")).toBeInTheDocument();

    rerender(<GridPattern><button type="button">Start</button></GridPattern>);
    expect(screen.getByRole("button", { name: "Start" })).toBeInTheDocument();
  });

  it("places the same cells on every render (server and client match)", () => {
    const first = render(<GridPattern highlightCount={10} />);
    const positions = cellPositions(first.container);
    first.unmount();

    const second = render(<GridPattern highlightCount={10} />);
    expect(positions).toHaveLength(10);
    expect(cellPositions(second.container)).toEqual(positions);
  });

  it("aligns cells to the grid and can turn them off", () => {
    const { container, rerender } = render(<GridPattern cellSize={40} lineWidth={1} />);
    const cell = container.querySelector<HTMLElement>("[data-cell]")!;
    expect((parseInt(cell.style.left) - 1) % 40).toBe(0);
    expect(cell.style.width).toBe("39px");

    rerender(<GridPattern highlightCells={false} />);
    expect(container.querySelectorAll("[data-cell]")).toHaveLength(0);
  });

  it("pulses cells with staggered delays", () => {
    const animate = vi.fn(() => ({ cancel: vi.fn() }));
    Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });
    render(<GridPattern highlightCount={5} />);

    expect(animate).toHaveBeenCalledTimes(5);
    const delays = animate.mock.calls.map((call) => ((call as unknown[])[1] as { delay: number }).delay);
    expect(new Set(delays).size).toBeGreaterThan(1);
  });
});
