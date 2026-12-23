import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FlowingGradient } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
});

describe("FlowingGradient", () => {
  it("loops all four colors through an oversized gradient", () => {
    render(<FlowingGradient heading="Flow" angle={90} colorA="#111111" colorB="#222222" colorC="#333333" colorD="#444444" />);
    const root = screen.getByText("Flow").closest<HTMLElement>("div.relative")!;

    expect(root.style.backgroundImage).toBe(
      "linear-gradient(90deg, rgb(17, 17, 17), rgb(34, 34, 34), rgb(51, 51, 51), rgb(68, 68, 68), rgb(17, 17, 17))",
    );
    expect(root.style.backgroundSize).toBe("300% 300%");
  });

  it("adds the decorative sheen only when asked", () => {
    const { container, rerender } = render(<FlowingGradient sheen />);
    expect(container.querySelector("[data-sheen]")).toHaveAttribute("aria-hidden", "true");
    rerender(<FlowingGradient sheen={false} />);
    expect(container.querySelector("[data-sheen]")).toBeNull();
  });

  it("slides the gradient and the sheen, and stops on unmount", () => {
    const cancel = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: vi.fn(() => ({ cancel })) });

    const { unmount } = render(<FlowingGradient speed={10} />);
    expect(HTMLElement.prototype.animate).toHaveBeenCalledTimes(2);
    unmount();
    expect(cancel).toHaveBeenCalledTimes(2);
  });
});
