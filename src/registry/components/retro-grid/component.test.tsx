import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RetroGrid } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
});

const floor = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>("div")].find((el) => el.style.transform.startsWith("rotateX"))!;

describe("RetroGrid", () => {
  it("tilts the floor by the configured angle", () => {
    const { container } = render(<RetroGrid angle={70} cellSize={50} />);
    expect(floor(container).style.transform).toBe("rotateX(70deg)");
    expect(floor(container).style.backgroundSize).toBe("50px 50px");
  });

  it("rolls the grid exactly one cell per loop", () => {
    const animate = vi.fn(() => ({ cancel: vi.fn() }));
    Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });
    render(<RetroGrid cellSize={60} speed={900} />);

    expect(animate).toHaveBeenCalledWith(
      [{ backgroundPosition: "0 0" }, { backgroundPosition: "0 60px" }],
      expect.objectContaining({ duration: 900, iterations: Infinity }),
    );
  });

  it("can hide the sun and keeps text on top", () => {
    const { container, rerender } = render(<RetroGrid heading="Outrun" sun />);
    const sun = () => [...container.querySelectorAll<HTMLElement>("[aria-hidden='true']")].find((el) => el.className.includes("rounded-full"));
    expect(sun()).toBeDefined();
    expect(screen.getByText("Outrun")).toBeInTheDocument();

    rerender(<RetroGrid heading="Outrun" sun={false} />);
    expect(sun()).toBeUndefined();
  });
});
