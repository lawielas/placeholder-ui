import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MagneticButton } from "./component";

afterEach(() => vi.unstubAllGlobals());

function setup(props = {}) {
  render(<MagneticButton label="Pull" strength={50} {...props} />);
  const button = screen.getByRole("button", { name: "Pull" });
  button.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 100, height: 40 }) as DOMRect;
  return button;
}

describe("MagneticButton", () => {
  it("moves toward the pointer by the configured strength", () => {
    const button = setup();
    fireEvent.pointerMove(button, { clientX: 90, clientY: 20 });
    // 40px right of center × 50% = 20px.
    expect(button.style.transform).toMatch(/^translate\(20px(, 0px)?\)$/);
  });

  it("springs back when the pointer leaves", () => {
    const button = setup();
    fireEvent.pointerMove(button, { clientX: 90, clientY: 20 });
    fireEvent.pointerLeave(button);
    expect(button.style.transform).toBe("");
  });

  it("stays put with reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const button = setup();
    fireEvent.pointerMove(button, { clientX: 90, clientY: 20 });
    expect(button.style.transform).toBe("");
  });
});
