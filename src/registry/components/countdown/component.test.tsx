import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Countdown } from "./component";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2027-01-01T00:00:00Z"));
});
afterEach(() => vi.useRealTimers());

const digits = (container: HTMLElement) =>
  [...container.querySelectorAll("[aria-hidden='true'] .tabular-nums")].map((node) => node.textContent);

describe("Countdown", () => {
  it("renders placeholders on the server", () => {
    const html = renderToString(<Countdown target="2027-01-02T00:00:00Z" />);
    // Each digit slot is a "-" until the browser knows the time.
    expect(html.match(/>-<\/span>/g)).toHaveLength(8);
    expect(html).not.toMatch(/>\d<\/span>/);
  });

  it("counts down to the target", () => {
    const { container } = render(<Countdown target="2027-01-02T03:04:05Z" />);
    act(() => vi.advanceTimersByTime(0));
    expect(digits(container)).toEqual(["01", "03", "04", "05"]);
    act(() => vi.advanceTimersByTime(1000));
    expect(digits(container)).toEqual(["01", "03", "04", "04"]);
  });

  it("gives screen readers a timer that changes by the minute", () => {
    render(<Countdown target="2027-01-02T03:04:05Z" label="Launching in" />);
    act(() => vi.advanceTimersByTime(0));
    const timer = screen.getByRole("timer");
    expect(timer).toHaveTextContent("Launching in 1 day, 3 hours, 4 minutes");
    act(() => vi.advanceTimersByTime(3000));
    expect(timer).toHaveTextContent("Launching in 1 day, 3 hours, 4 minutes");
  });

  it("shows the end text and calls onEnd once", () => {
    const onEnd = vi.fn();
    render(<Countdown target="2027-01-01T00:00:02Z" endText="Live!" onEnd={onEnd} />);
    act(() => vi.advanceTimersByTime(0));
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByRole("timer")).toHaveTextContent("Live!");
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it("can hide seconds", () => {
    const { container } = render(<Countdown target="2027-01-02T00:00:00Z" showSeconds={false} />);
    act(() => vi.advanceTimersByTime(0));
    expect(digits(container)).toHaveLength(3);
  });

  it("counts to a week and a half away without a target (demo)", () => {
    const { container } = render(<Countdown />);
    act(() => vi.advanceTimersByTime(0));
    expect(digits(container)).toEqual(["07", "12", "00", "00"]);
  });
});
