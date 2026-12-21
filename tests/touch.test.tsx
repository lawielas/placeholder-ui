/**
 * Touch behavior for pointer-reactive components: they respond where a
 * finger lands, follow horizontal drags (touch-action: pan-y keeps vertical
 * scrolling), and reset when the finger lifts or the browser cancels.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Dock } from "@/registry/components/dock/component";
import { MagneticButton } from "@/registry/components/magnetic-button/component";
import { SpotlightBackground } from "@/registry/components/spotlight-background/component";
import { SpotlightCard } from "@/registry/components/spotlight-card/component";
import { TiltCard } from "@/registry/components/tilt-card/component";

const touch = { pointerType: "touch" };
const box =
  (left = 0, top = 0, width = 200, height = 100) =>
  () =>
    ({
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
    }) as DOMRect;

describe("SpotlightCard on touch", () => {
  function setup() {
    render(<SpotlightCard heading="Lit" />);
    const card = screen
      .getByRole("heading")
      .closest("div.group") as HTMLElement;
    card.getBoundingClientRect = box();
    return card;
  }

  it("lets vertical swipes scroll the page", () => {
    expect(setup()).toHaveClass("touch-pan-y");
  });

  it("lights up where the finger lands and follows it", () => {
    const card = setup();
    fireEvent.pointerDown(card, { ...touch, clientX: 30, clientY: 40 });
    expect(card.style.getPropertyValue("--spotlight-x")).toBe("30px");
    expect(card).toHaveAttribute("data-touch");

    fireEvent.pointerMove(card, { ...touch, clientX: 120, clientY: 40 });
    expect(card.style.getPropertyValue("--spotlight-x")).toBe("120px");
  });

  it("fades when the finger lifts or the browser takes over scrolling", () => {
    const card = setup();
    fireEvent.pointerDown(card, { ...touch, clientX: 30, clientY: 40 });
    fireEvent.pointerUp(card, touch);
    expect(card).not.toHaveAttribute("data-touch");

    fireEvent.pointerDown(card, { ...touch, clientX: 30, clientY: 40 });
    fireEvent.pointerCancel(card, touch);
    expect(card).not.toHaveAttribute("data-touch");
  });

  it("doesn't mark mouse presses as touch", () => {
    const card = setup();
    fireEvent.pointerDown(card, {
      pointerType: "mouse",
      clientX: 30,
      clientY: 40,
    });
    expect(card).not.toHaveAttribute("data-touch");
  });
});

describe("SpotlightBackground on touch", () => {
  it("jumps to the finger and returns to the beam on release", () => {
    render(<SpotlightBackground heading="Stage" />);
    const root = screen
      .getByText("Stage")
      .closest("div.isolate") as HTMLElement;
    root.getBoundingClientRect = box(10, 20, 400, 300);
    expect(root).toHaveClass("touch-pan-y");

    fireEvent.pointerDown(root, { ...touch, clientX: 110, clientY: 70 });
    expect(root.style.getPropertyValue("--spot-x")).toBe("100px");

    fireEvent.pointerUp(root, touch);
    expect(root.style.getPropertyValue("--spot-x")).toBe("50%");
  });
});

describe("TiltCard on touch", () => {
  it("tilts toward the finger while pressed and settles on release", () => {
    const { container } = render(<TiltCard maxTilt={10} hoverScale={100} />);
    const wrapper = container.firstElementChild as HTMLElement;
    const card = wrapper.firstElementChild as HTMLElement;
    wrapper.getBoundingClientRect = box();
    expect(wrapper).toHaveClass("touch-pan-y");

    fireEvent.pointerDown(wrapper, { ...touch, clientX: 200, clientY: 0 });
    expect(card.style.transform).toBe("rotateX(10deg) rotateY(10deg) scale(1)");

    fireEvent.pointerUp(wrapper, touch);
    expect(card.style.transform).toBe("");
  });

  it("keeps the tilt after a mouse click (mouse resets on leave)", () => {
    const { container } = render(<TiltCard maxTilt={10} hoverScale={100} />);
    const wrapper = container.firstElementChild as HTMLElement;
    const card = wrapper.firstElementChild as HTMLElement;
    wrapper.getBoundingClientRect = box();

    fireEvent.pointerMove(wrapper, {
      pointerType: "mouse",
      clientX: 200,
      clientY: 0,
    });
    fireEvent.pointerUp(wrapper, { pointerType: "mouse" });
    expect(card.style.transform).not.toBe("");
  });
});

describe("MagneticButton on touch", () => {
  it("leans toward the finger while pressed and springs back on release", () => {
    render(<MagneticButton label="Pull" strength={50} />);
    const button = screen.getByRole("button", { name: "Pull" });
    button.getBoundingClientRect = box(0, 0, 100, 40);
    expect(button).toHaveClass("touch-pan-y");

    fireEvent.pointerDown(button, { ...touch, clientX: 90, clientY: 20 });
    expect(button.style.transform).toMatch(/^translate\(20px(, 0px)?\)$/);

    fireEvent.pointerUp(button, touch);
    expect(button.style.transform).toBe("");
  });
});

describe("Dock on touch", () => {
  it("magnifies under a sliding finger and settles when it lifts", () => {
    render(
      <Dock items={["A", "B", "C"].map((label) => ({ label, icon: "M4 4h16v16H4Z" }))} baseSize={40} magnification={200} reach={100} />,
    );
    const links = screen.getAllByRole("link");
    links.forEach((link, index) => {
      link.getBoundingClientRect = () =>
        ({ left: index * 50, width: 40, top: 0, height: 40 }) as DOMRect;
    });
    const list = screen.getByRole("list");
    expect(list).toHaveClass("touch-pan-y");

    fireEvent.pointerDown(list, { ...touch, clientX: 20 });
    expect(parseFloat(links[0].style.width)).toBeCloseTo(80);

    fireEvent.pointerMove(list, { ...touch, clientX: 120 });
    expect(parseFloat(links[2].style.width)).toBeCloseTo(80);

    fireEvent.pointerUp(list, touch);
    expect(links.map((link) => link.style.width)).toEqual([
      "40px",
      "40px",
      "40px",
    ]);
  });
});
