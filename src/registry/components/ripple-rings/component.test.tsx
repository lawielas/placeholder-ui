import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RippleRings } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
});

describe("RippleRings", () => {
  it("rests as evenly spaced rings when nothing moves", () => {
    const { container } = render(<RippleRings ringCount={4} animate={false} />);
    const rings = [...container.querySelectorAll<HTMLElement>("[data-ring]")];

    expect(rings).toHaveLength(4);
    expect(rings.map((ring) => ring.style.transform)).toEqual([
      "translate(-50%, -50%) scale(0.25)",
      "translate(-50%, -50%) scale(0.5)",
      "translate(-50%, -50%) scale(0.75)",
      "translate(-50%, -50%) scale(1)",
    ]);
    rings.forEach((ring) => expect(ring).toHaveAttribute("aria-hidden", "true"));
  });

  it("staggers the ripples across one cycle", () => {
    const cancel = vi.fn();
    const animate = vi.fn(() => ({ cancel }));
    Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });

    const { unmount } = render(<RippleRings ringCount={4} speed={8} />);
    const timings = animate.mock.calls.map((call) => (call as unknown[])[1] as KeyframeAnimationOptions);
    expect(timings.map((timing) => timing.duration)).toEqual([8000, 8000, 8000, 8000]);
    expect(timings.map((timing) => Number(timing.delay) + 0)).toEqual([0, -2000, -4000, -6000]);
    unmount();
    expect(cancel).toHaveBeenCalledTimes(4);
  });
});
