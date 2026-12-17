import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HoldButton } from "./component";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const button = () => screen.getByRole("button");

describe("HoldButton", () => {
  it("confirms after holding for the full duration", () => {
    const onConfirm = vi.fn();
    render(<HoldButton duration={1000} onConfirm={onConfirm} />);
    fireEvent.pointerDown(button(), { button: 0 });
    act(() => vi.advanceTimersByTime(999));
    expect(onConfirm).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(button()).toHaveTextContent("Deleted");
    expect(button()).toHaveAttribute("aria-disabled", "true");
  });

  it("does nothing if you let go early", () => {
    const onConfirm = vi.fn();
    render(<HoldButton duration={1000} onConfirm={onConfirm} tapToConfirm={false} />);
    fireEvent.pointerDown(button(), { button: 0 });
    act(() => vi.advanceTimersByTime(600));
    fireEvent.pointerUp(button());
    act(() => vi.advanceTimersByTime(2000));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(button()).toHaveTextContent("Hold to delete");
  });

  it("cancels when the pointer leaves", () => {
    const onConfirm = vi.fn();
    render(<HoldButton duration={1000} onConfirm={onConfirm} />);
    fireEvent.pointerDown(button(), { button: 0 });
    act(() => vi.advanceTimersByTime(500));
    fireEvent.pointerLeave(button());
    act(() => vi.advanceTimersByTime(1000));
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("works by holding Space or Enter", () => {
    const onConfirm = vi.fn();
    render(<HoldButton duration={1000} onConfirm={onConfirm} />);
    fireEvent.keyDown(button(), { key: " " });
    fireEvent.keyDown(button(), { key: " ", repeat: true });
    act(() => vi.advanceTimersByTime(1000));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("offers a second press after a quick tap, then resets if unused", () => {
    const onConfirm = vi.fn();
    render(<HoldButton onConfirm={onConfirm} />);
    fireEvent.pointerDown(button(), { button: 0 });
    fireEvent.pointerUp(button());
    expect(button()).toHaveTextContent("Press again to delete");
    expect(screen.getByText("Press again to delete", { selector: "[aria-live] , [aria-live] *" })).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(3000));
    expect(button()).toHaveTextContent("Hold to delete");
  });

  it("confirms with two taps", () => {
    const onConfirm = vi.fn();
    render(<HoldButton onConfirm={onConfirm} />);
    for (let tap = 0; tap < 2; tap++) {
      fireEvent.pointerDown(button(), { button: 0 });
      fireEvent.pointerUp(button());
      fireEvent.click(button());
      act(() => vi.advanceTimersByTime(10));
    }
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("confirms with two clicks from assistive technology (no press events)", () => {
    const onConfirm = vi.fn();
    render(<HoldButton onConfirm={onConfirm} />);
    fireEvent.click(button());
    fireEvent.click(button());
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Deleted", { selector: "[aria-live]" })).toBeInTheDocument();
  });

  it("describes how to use it", () => {
    render(<HoldButton />);
    expect(button()).toHaveAccessibleDescription("Press and hold, or press twice, to confirm.");
  });

  it("resets after confirming", () => {
    render(<HoldButton duration={500} resetAfter={1000} />);
    fireEvent.pointerDown(button(), { button: 0 });
    act(() => vi.advanceTimersByTime(500));
    act(() => vi.advanceTimersByTime(1000));
    expect(button()).toHaveTextContent("Hold to delete");
    expect(button()).not.toHaveAttribute("aria-disabled");
  });
});
