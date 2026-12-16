import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RevealText } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
  vi.unstubAllGlobals();
});

function mockAnimate() {
  const animate = vi.fn(() => ({ cancel: vi.fn(), onfinish: null }));
  Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });
  return animate;
}

describe("RevealText", () => {
  it("gives screen readers the sentence once and hides the pieces", () => {
    const { container } = render(<RevealText as="h1" text="Hello brave world" />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Hello brave world");
    expect(screen.getByText("Hello brave world")).toHaveClass("sr-only");
    expect(container.querySelector("[aria-hidden='true']")).not.toBeNull();
  });

  it("splits by word or by letter", () => {
    const { container, rerender } = render(<RevealText text="ab cd" splitBy="words" />);
    expect(container.querySelectorAll("[data-piece]")).toHaveLength(2);

    rerender(<RevealText text="ab cd" splitBy="letters" />);
    expect(container.querySelectorAll("[data-piece]")).toHaveLength(4);
  });

  it("staggers each piece", () => {
    const animate = mockAnimate();
    render(<RevealText text="one two three" stagger={100} startOnView={false} />);

    expect(animate).toHaveBeenCalledTimes(3);
    expect(animate.mock.calls.map((call) => (call as unknown[])[1])).toEqual([
      expect.objectContaining({ delay: 0 }),
      expect.objectContaining({ delay: 100 }),
      expect.objectContaining({ delay: 200 }),
    ]);
  });

  it("shows everything immediately with reduced motion", () => {
    const animate = mockAnimate();
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const { container } = render(<RevealText text="still here" startOnView={false} />);

    expect(animate).not.toHaveBeenCalled();
    container.querySelectorAll<HTMLElement>("[data-piece]").forEach((piece) => {
      expect(piece.style.opacity).toBe("");
    });
  });
});
