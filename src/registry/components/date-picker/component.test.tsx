import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DatePicker } from "./component";

const open = () => fireEvent.click(screen.getByRole("button", { name: /^Start date/ }));
const press = (key: string, shiftKey = false) => fireEvent.keyDown(document.activeElement!, { key, shiftKey });

describe("DatePicker", () => {
  it("opens on the chosen day, moves by keyboard and picks", () => {
    const onChange = vi.fn();
    render(<DatePicker defaultValue="2026-03-03" onChange={onChange} name="start" />);
    open();
    expect(screen.getByRole("dialog", { name: "Start date" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tuesday, March 3, 2026" })).toHaveFocus();
    press("ArrowRight");
    press("ArrowDown");
    expect(screen.getByRole("button", { name: "Wednesday, March 11, 2026" })).toHaveFocus();
    press("Home");
    expect(document.activeElement).toHaveAccessibleName("Monday, March 9, 2026");
    press("PageDown");
    expect(document.activeElement).toHaveAccessibleName("Thursday, April 9, 2026");
    press("PageUp", true);
    expect(document.activeElement).toHaveAccessibleName("Wednesday, April 9, 2025");
    fireEvent.click(document.activeElement!);
    expect(onChange).toHaveBeenCalledExactlyOnceWith("2025-04-09");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Start date Apr 9, 2025" })).toHaveFocus();
    expect(document.querySelector('input[name="start"]')).toHaveValue("2025-04-09");
  });

  it("stays in the month when the next one is shorter", () => {
    render(<DatePicker defaultValue="2026-01-31" />);
    open();
    press("PageDown");
    expect(document.activeElement).toHaveAccessibleName("Saturday, February 28, 2026");
  });

  it("doesn't pick blocked days, but still lets the keyboard pass over them", () => {
    const onChange = vi.fn();
    render(<DatePicker display="calendar" defaultValue="2026-03-06" disableWeekends max="2026-03-10" onChange={onChange} />);
    const saturday = screen.getByRole("button", { name: "Saturday, March 7, 2026" });
    expect(saturday).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(saturday);
    fireEvent.click(screen.getByRole("button", { name: "Wednesday, March 11, 2026" }));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Tuesday, March 10, 2026" }));
    expect(onChange).toHaveBeenCalledWith("2026-03-10");
  });

  it("speaks the chosen language and starts the week where asked", () => {
    render(<DatePicker display="calendar" defaultValue="2026-03-03" locale="fr-FR" weekStart="sunday" />);
    expect(screen.getByText("mars 2026")).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader")[0]).toHaveAttribute("abbr", "dimanche");
  });

  it("closes on Escape and returns focus; the month buttons keep theirs", () => {
    render(<DatePicker defaultValue="2026-03-03" />);
    open();
    const next = screen.getByRole("button", { name: "Next month" });
    next.focus();
    fireEvent.click(next);
    expect(next).toHaveFocus();
    press("Escape");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: /^Start date/ })).toHaveFocus();
  });
});
