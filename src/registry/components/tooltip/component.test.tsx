import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { vi } from "vitest";

import { Tooltip } from "./component";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const tip = () => screen.getByRole("tooltip", { hidden: true });

describe("Tooltip", () => {
  it("describes its trigger", () => {
    render(<Tooltip content="Helpful hint" />);
    expect(screen.getByRole("button")).toHaveAccessibleDescription("Helpful hint");
    expect(tip()).toHaveAttribute("data-state", "closed");
  });

  it("shows on keyboard focus right away", () => {
    render(<Tooltip />);
    fireEvent.focus(screen.getByRole("button"));
    expect(tip()).toHaveAttribute("data-state", "open");
  });

  it("shows on hover after the delay and stays while the pointer is on it", () => {
    const { container } = render(<Tooltip delay={200} />);
    const wrapper = container.firstElementChild!;
    fireEvent.pointerEnter(wrapper, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(199));
    expect(tip()).toHaveAttribute("data-state", "closed");
    act(() => vi.advanceTimersByTime(1));
    expect(tip()).toHaveAttribute("data-state", "open");

    fireEvent.pointerLeave(wrapper, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(50));
    fireEvent.pointerEnter(wrapper, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(500));
    expect(tip()).toHaveAttribute("data-state", "open");

    fireEvent.pointerLeave(wrapper, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(100));
    expect(tip()).toHaveAttribute("data-state", "closed");
  });

  it("hides with Escape without moving focus", () => {
    render(<Tooltip />);
    const button = screen.getByRole("button");
    button.focus();
    fireEvent.focus(button);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(tip()).toHaveAttribute("data-state", "closed");
    expect(button).toHaveFocus();
  });
});
