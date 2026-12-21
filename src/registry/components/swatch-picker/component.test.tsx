import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SwatchPicker } from "./component";

const SWATCHES = [
  { name: "Violet", hex: "#7C3AED" },
  { name: "Snow", hex: "#F5F5F4" },
  { name: "Ink", hex: "#1C1917" },
];

describe("SwatchPicker", () => {
  it("is a fieldset of radios named by color", () => {
    render(<SwatchPicker label="Color" swatches={SWATCHES} defaultIndex={2} />);
    expect(screen.getByRole("group", { name: /Color/ })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Snow" })).toBeChecked();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
  });

  it("selects a color", () => {
    const onChange = vi.fn();
    render(<SwatchPicker swatches={SWATCHES} onChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "Ink" }));
    expect(screen.getByRole("radio", { name: "Ink" })).toBeChecked();
    expect(onChange).toHaveBeenCalledWith({ name: "Ink", hex: "#1C1917" });
  });

  it("uses a check mark that stands out on light and dark swatches", () => {
    const { container } = render(<SwatchPicker swatches={SWATCHES} />);
    const strokes = [...container.querySelectorAll("svg")].map((svg) => svg.getAttribute("stroke"));
    expect(strokes).toEqual(["#FFFFFF", "#1C1917", "#FFFFFF"]);
  });

  it("submits with a form under the given name", () => {
    render(<SwatchPicker swatches={SWATCHES} name="color" />);
    expect(screen.getByRole("radio", { name: "Violet" })).toHaveAttribute("name", "color");
    expect(screen.getByRole("radio", { name: "Violet" })).toHaveAttribute("value", "#7C3AED");
  });
});
