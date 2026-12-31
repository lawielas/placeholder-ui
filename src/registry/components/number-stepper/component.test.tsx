import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { NumberStepper } from "./component";

describe("NumberStepper", () => {
  it("steps with buttons and keys, within the limits", () => {
    const onChange = vi.fn();
    render(<NumberStepper label="Guests" start={2} min={1} max={12} onChange={onChange} />);
    const field = screen.getByRole("spinbutton", { name: "Guests" });
    fireEvent.click(screen.getByRole("button", { name: "Less Guests" }));
    expect(field).toHaveValue("1");
    fireEvent.click(screen.getByRole("button", { name: "Less Guests" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(field, { key: "PageUp" });
    expect(field).toHaveAttribute("aria-valuenow", "11");
    fireEvent.keyDown(field, { key: "End" });
    expect(onChange).toHaveBeenLastCalledWith(12);
  });

  it("lets people finish typing before correcting them", () => {
    render(<NumberStepper start={5} min={5} max={50} />);
    const field = screen.getByRole("spinbutton");
    fireEvent.change(field, { target: { value: "2" } });
    expect(field).toHaveValue("2");
    fireEvent.change(field, { target: { value: "200" } });
    fireEvent.blur(field);
    expect(field).toHaveValue("50");
    fireEvent.change(field, { target: { value: "lots" } });
    fireEvent.blur(field);
    expect(field).toHaveValue("50");
  });

  it("adds decimals without drift, and takes a comma", () => {
    const { container } = render(<NumberStepper start={0.1} min={0} max={1} step={0.1} name="kg" />);
    const field = screen.getByRole("spinbutton");
    fireEvent.keyDown(field, { key: "ArrowUp" });
    fireEvent.keyDown(field, { key: "ArrowUp" });
    expect(field).toHaveValue("0.3");
    fireEvent.change(field, { target: { value: "0,7" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(container.querySelector("[name=kg]")).toHaveValue("0.7");
  });
});
