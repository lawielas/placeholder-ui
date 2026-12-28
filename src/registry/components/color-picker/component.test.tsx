import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ColorPicker } from "./component";

const hex = () => screen.getByRole("textbox", { name: "Hex" });
const area = () => screen.getByRole("slider", { name: "Saturation and brightness" });

describe("ColorPicker", () => {
  it.each(["#EF4444", "#0EA5E9", "#8B5CF6", "#22C55E", "#010203", "#FFFFFF", "#000000", "#F59E0B"])("shows %s exactly", (color) => {
    render(<ColorPicker color={color} />);
    expect(hex()).toHaveValue(color);
  });

  it("moves with the arrow keys and says where it is", () => {
    const onChange = vi.fn();
    render(<ColorPicker color="#FF0000" onChange={onChange} />);
    fireEvent.keyDown(area(), { key: "ArrowLeft", shiftKey: true });
    fireEvent.keyDown(area(), { key: "ArrowDown", shiftKey: true });
    expect(area()).toHaveAttribute("aria-valuetext", "Saturation 90%, brightness 90%");
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("takes a typed code, short or without the #, and puts back nonsense", () => {
    const onChange = vi.fn();
    render(<ColorPicker color="#000000" onChange={onChange} />);
    fireEvent.change(hex(), { target: { value: "0f8" } });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.blur(hex());
    expect(onChange).toHaveBeenLastCalledWith("#00FF88");
    fireEvent.change(hex(), { target: { value: "zzz" } });
    expect(hex()).toBeInvalid();
    fireEvent.blur(hex());
    expect(hex()).toHaveValue("#00FF88");
  });

  it("remembers the hue through gray, and marks the chosen swatch", () => {
    render(<ColorPicker color="#0000FF" swatches={["#808080", "#0000FF"]} />);
    fireEvent.click(screen.getByRole("button", { name: "#808080" }));
    expect(screen.getByRole("button", { name: "#808080" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("slider", { name: "Hue" })).toHaveValue("240");
  });
});
