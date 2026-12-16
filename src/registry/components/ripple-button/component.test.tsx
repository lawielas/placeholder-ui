import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RippleButton } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
  vi.unstubAllGlobals();
});

function mockAnimate() {
  const animate = vi.fn(() => ({ onfinish: null, cancel: vi.fn() }));
  Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });
  return animate;
}

describe("RippleButton", () => {
  it("is a named type=button that forwards clicks", () => {
    const onClick = vi.fn();
    render(<RippleButton label="Go" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Go" }), { detail: 1 });
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("starts the ripple where the pointer clicked", () => {
    mockAnimate();
    render(<RippleButton label="Go" />);
    const button = screen.getByRole("button");
    button.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 40 }) as DOMRect;

    fireEvent.click(button, { clientX: 20, clientY: 10, detail: 1 });

    const wave = button.querySelector<HTMLElement>("span[aria-hidden='true']")!;
    // size = 100 * 2.2 = 220, centered on (20, 10)
    expect(wave.style.left).toBe("-90px");
    expect(wave.style.top).toBe("-100px");
  });

  it("ripples from the center for keyboard clicks", () => {
    mockAnimate();
    render(<RippleButton label="Go" />);
    const button = screen.getByRole("button");
    button.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 40 }) as DOMRect;

    fireEvent.click(button, { detail: 0 });

    const wave = button.querySelector<HTMLElement>("span[aria-hidden='true']")!;
    expect(wave.style.left).toBe("-60px");
  });

  it("skips the ripple with reduced motion", () => {
    const animate = mockAnimate();
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    render(<RippleButton label="Go" />);
    fireEvent.click(screen.getByRole("button"), { detail: 1 });
    expect(animate).not.toHaveBeenCalled();
  });
});
