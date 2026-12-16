import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SpotlightBackground } from "./component";

function setup(props = {}) {
  render(<SpotlightBackground heading="Lit" {...props} />);
  const root = screen.getByText("Lit").closest("div.isolate") as HTMLElement;
  root.getBoundingClientRect = () =>
    ({ left: 10, top: 20, width: 400, height: 300 }) as DOMRect;
  return root;
}

describe("SpotlightBackground", () => {
  it("starts as a beam from the top center", () => {
    const root = setup();
    expect(root.style.getPropertyValue("--spot-x")).toBe("50%");
    expect(root.style.getPropertyValue("--spot-y")).toBe("0%");
  });

  it("follows the pointer and returns to the beam when it leaves", () => {
    const root = setup();
    fireEvent.pointerMove(root, { clientX: 110, clientY: 70 });
    expect(root.style.getPropertyValue("--spot-x")).toBe("100px");
    expect(root.style.getPropertyValue("--spot-y")).toBe("50px");

    fireEvent.pointerLeave(root);
    expect(root.style.getPropertyValue("--spot-x")).toBe("50%");
  });

  it("stays put when following is off", () => {
    const root = setup({ followPointer: false });
    fireEvent.pointerMove(root, { clientX: 110, clientY: 70 });
    expect(root.style.getPropertyValue("--spot-x")).toBe("50%");
  });
});
