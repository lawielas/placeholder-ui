import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TiltCard } from "./component";

describe("TiltCard", () => {
  it("renders its heading and text", () => {
    render(<TiltCard heading="Hello" text="World" />);
    expect(screen.getByRole("heading", { name: "Hello" })).toBeInTheDocument();
    expect(screen.getByText("World")).toBeInTheDocument();
  });

  it("tilts toward the pointer and shows the glare, then resets", () => {
    const { container } = render(
      <TiltCard maxTilt={10} hoverScale={100} glareOpacity={40} />,
    );
    const wrapper = container.firstElementChild as HTMLElement;
    const card = wrapper.firstElementChild as HTMLElement;
    wrapper.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 200, height: 100 }) as DOMRect;

    // Top-right corner: tilt back (rotateX +) and to the right (rotateY +).
    fireEvent.pointerMove(wrapper, { clientX: 200, clientY: 0 });
    expect(card.style.transform).toBe("rotateX(10deg) rotateY(10deg) scale(1)");
    expect(card.style.getPropertyValue("--glare-opacity")).toBe("0.4");

    fireEvent.pointerLeave(wrapper);
    expect(card.style.transform).toBe("");
    expect(card.style.getPropertyValue("--glare-opacity")).toBe("0");
  });

  it("can turn the glare off", () => {
    const { container } = render(<TiltCard glare={false} />);
    expect(container.querySelector("[style*='mix-blend-mode']")).toBeNull();
  });
});
