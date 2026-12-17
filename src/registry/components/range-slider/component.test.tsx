import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RangeSlider } from "./component";

describe("RangeSlider", () => {
  it("is a labelled group of two labelled sliders with spoken values", () => {
    render(<RangeSlider label="Price" startLow={200} startHigh={750} prefix="$" />);
    expect(screen.getByRole("group", { name: "Price" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Minimum price" })).toHaveAttribute("aria-valuetext", "$200");
    expect(screen.getByRole("slider", { name: "Maximum price" })).toHaveAttribute("aria-valuetext", "$750");
  });

  it("updates and keeps the thumbs from crossing", () => {
    const onChange = vi.fn();
    render(<RangeSlider min={0} max={100} step={5} startLow={20} startHigh={60} onChange={onChange} />);
    const low = screen.getByRole("slider", { name: /Minimum/ });
    fireEvent.change(low, { target: { value: "90" } });
    expect(low).toHaveValue("55");
    expect(onChange).toHaveBeenLastCalledWith(55, 60);
    const high = screen.getByRole("slider", { name: /Maximum/ });
    fireEvent.change(high, { target: { value: "10" } });
    expect(high).toHaveValue("60");
  });

  it("copes with any combination of settings", () => {
    render(<RangeSlider min={100} max={0} step={5000} startLow={-50} startHigh={900} />);
    const [low, high] = screen.getAllByRole("slider");
    expect(Number((low as HTMLInputElement).value)).toBeLessThan(Number((high as HTMLInputElement).value));
  });
});
