import { act, fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Kbd } from "./component";

const caps = (container: HTMLElement) => [...container.querySelectorAll("kbd kbd")];

describe("Kbd", () => {
  it("nests a kbd per key and speaks symbols by name", () => {
    const { container } = render(<Kbd keys="⌘ ⇧ K" />);
    expect(container.firstElementChild!.tagName).toBe("KBD");
    expect(caps(container).map((cap) => cap.textContent)).toEqual(["⌘", "⇧", "K"]);
    expect(container.querySelector(".sr-only")).toHaveTextContent("Command Shift K");
  });

  it("accepts plus-separated words", () => {
    const { container } = render(<Kbd keys="Ctrl + Shift + p" separator="plus" />);
    expect(caps(container).map((cap) => cap.textContent)).toEqual(["Ctrl", "Shift", "P"]);
    expect(container.querySelector(".sr-only")).toHaveTextContent("Control Shift P");
  });

  it("presses the keys that are held", () => {
    const { container } = render(<Kbd keys="⌘ K" />);
    act(() => {
      fireEvent.keyDown(window, { key: "k", metaKey: true });
    });
    expect(caps(container).every((cap) => cap.hasAttribute("data-pressed"))).toBe(true);
    act(() => {
      fireEvent.keyUp(window, { key: "k", metaKey: false });
    });
    expect(caps(container).some((cap) => cap.hasAttribute("data-pressed"))).toBe(false);
  });

  it("can ignore the keyboard", () => {
    const { container } = render(<Kbd keys="Esc" pressOnKeydown={false} />);
    act(() => {
      fireEvent.keyDown(window, { key: "Escape" });
    });
    expect(caps(container)[0]).not.toHaveAttribute("data-pressed");
  });
});
