import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ConfettiButton } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
  vi.unstubAllGlobals();
});

describe("ConfettiButton", () => {
  it("bursts the configured number of pieces and still calls onClick", () => {
    const animate = vi.fn(() => ({ onfinish: null }));
    Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });
    const onClick = vi.fn();
    const { container } = render(<ConfettiButton label="Yay" particleCount={12} onClick={onClick} />);

    fireEvent.click(screen.getByRole("button", { name: "Yay" }));

    expect(onClick).toHaveBeenCalledOnce();
    expect(animate).toHaveBeenCalledTimes(12);
    expect(container.querySelector("[aria-hidden='true']")!.children).toHaveLength(12);
  });

  it("keeps the confetti layer decorative", () => {
    const { container } = render(<ConfettiButton />);
    expect(container.querySelector("[aria-hidden='true']")).toHaveClass("pointer-events-none");
  });

  it("does nothing extra with reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const { container } = render(<ConfettiButton particleCount={12} />);
    fireEvent.click(screen.getByRole("button"));
    expect(container.querySelector("[aria-hidden='true']")!.children).toHaveLength(0);
  });
});
