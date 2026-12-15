import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MeshGradient } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
});

describe("MeshGradient", () => {
  it("blends all four colors over a filled mesh", () => {
    const { container } = render(
      <MeshGradient colorA="#111111" colorB="#222222" colorC="#333333" colorD="#444444" />,
    );
    const mesh = container.querySelector<HTMLElement>(".blur-3xl")!;

    expect(mesh).toHaveAttribute("aria-hidden", "true");
    expect(mesh.style.backgroundImage.match(/radial-gradient/g)).toHaveLength(4);
    expect(mesh.style.backgroundColor).toBe("rgb(34, 34, 34)");
  });

  it("adds a scrim only when asked", () => {
    const { container, rerender } = render(<MeshGradient scrim={30} />);
    const count = () => container.querySelectorAll("[aria-hidden='true']").length;
    expect(count()).toBe(2);

    rerender(<MeshGradient scrim={0} />);
    expect(count()).toBe(1);
  });

  it("animates the mesh and stops on unmount", () => {
    const cancel = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "animate", {
      configurable: true,
      value: vi.fn(() => ({ cancel })),
    });

    const { unmount } = render(<MeshGradient speed={10} />);
    expect(HTMLElement.prototype.animate).toHaveBeenCalledWith(
      expect.any(Array),
      expect.objectContaining({ duration: 10_000, iterations: Infinity }),
    );
    unmount();
    expect(cancel).toHaveBeenCalled();
    expect(screen.queryByText("Mesh Gradient")).not.toBeInTheDocument();
  });
});
