import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EventCalendar } from "./component";

const events = [
  { title: "Late", date: "2026-03-10", time: "15:00", color: "#000000" },
  { title: "Early", date: "2026-03-10", time: "09:00", color: "#000000" },
  { title: "Whole day", date: "2026-03-11", time: "", color: "#000000" },
];
const day = (name: RegExp) => screen.getByRole("button", { name });

describe("EventCalendar", () => {
  it("counts events on each day and lists the chosen day's in order", () => {
    render(<EventCalendar startDate="2026-03-10" events={events} />);
    expect(day(/March 10, 2026/)).toHaveAccessibleName("Tuesday, March 10, 2026, 2 events");
    const list = within(screen.getByRole("list", { name: "Tuesday, March 10" })).getAllByRole("listitem");
    expect(list.map((item) => item.textContent)).toEqual(["09:00Early", "15:00Late"]);
  });

  it("moves by keyboard, turning the page when needed", () => {
    const onDaySelect = vi.fn();
    render(<EventCalendar startDate="2026-03-31" events={events} onDaySelect={onDaySelect} />);
    day(/March 31, 2026/).focus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(day(/April 1, 2026/)).toHaveFocus();
    expect(onDaySelect).toHaveBeenCalledWith("2026-04-01");
    expect(screen.getByRole("region", { name: "April 2026" })).toBeInTheDocument();
    expect(screen.getByText("Nothing planned.")).toBeInTheDocument();
  });

  it("keeps a day that exists when the month is shorter", () => {
    render(<EventCalendar startDate="2026-03-31" events={[]} />);
    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(day(/February 28, 2026/)).toHaveAttribute("tabindex", "0");
  });
});
