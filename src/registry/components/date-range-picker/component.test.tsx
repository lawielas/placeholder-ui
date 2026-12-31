import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DateRangePicker } from "./component";

const march = { start: "2026-03-10", end: "2026-03-12" };
const day = (name: string) => screen.getByRole("button", { name: new RegExp(name) });
const field = () => screen.getByRole("button", { name: /^Report period/ });

describe("DateRangePicker", () => {
  it("takes the two days in either order", () => {
    const onChange = vi.fn();
    render(<DateRangePicker defaultValue={march} onChange={onChange} name="period" />);
    fireEvent.click(field());
    fireEvent.click(day("March 20, 2026"));
    expect(screen.getByRole("status")).toHaveTextContent("Now choose the other end");
    fireEvent.click(day("March 5, 2026"));
    expect(onChange).toHaveBeenCalledWith({ start: "2026-03-05", end: "2026-03-20" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(field()).toHaveFocus();
    expect(field()).toHaveAccessibleName("Report period Mar 5, 2026 to Mar 20, 2026");
    expect(document.querySelector("[name=period-end]")).toHaveValue("2026-03-20");
  });

  it("works from the keyboard, across months", () => {
    const onChange = vi.fn();
    render(<DateRangePicker defaultValue={march} onChange={onChange} />);
    fireEvent.click(field());
    expect(day("March 10, 2026, first day")).toHaveFocus();
    fireEvent.click(document.activeElement!);
    fireEvent.keyDown(document.activeElement!, { key: "PageDown" });
    expect(day("April 10, 2026")).toHaveFocus();
    fireEvent.click(document.activeElement!);
    expect(onChange).toHaveBeenCalledWith({ start: "2026-03-10", end: "2026-04-10" });
  });

  it("has quick ranges that end today, and gives up on Escape", () => {
    vi.useFakeTimers({ now: new Date(2026, 4, 10, 12) });
    const onChange = vi.fn();
    render(<DateRangePicker onChange={onChange} />);
    fireEvent.click(field());
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(field()).toHaveFocus();
    fireEvent.click(field());
    fireEvent.click(screen.getByRole("button", { name: "Last 7 days" }));
    expect(onChange).toHaveBeenCalledWith({ start: "2026-05-04", end: "2026-05-10" });
    vi.useRealTimers();
  });

  it("refuses past days when asked", () => {
    vi.useFakeTimers({ now: new Date(2026, 4, 10, 12) });
    render(<DateRangePicker disablePast />);
    fireEvent.click(field());
    expect(day("May 9, 2026")).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(day("May 9, 2026"));
    expect(screen.getByRole("status")).toHaveTextContent("Choose the first day.");
    vi.useRealTimers();
  });
});
