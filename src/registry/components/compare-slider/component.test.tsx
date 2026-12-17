import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CompareSlider } from "./component";

describe("CompareSlider", () => {
  it("is a labelled range input that says what's shown", () => {
    render(<CompareSlider start={30} />);
    const slider = screen.getByRole("slider", { name: "Compare before and after" });
    expect(slider).toHaveValue("30");
    expect(slider).toHaveAttribute("aria-valuetext", "30% before, 70% after");
  });

  it("moves the divider", () => {
    const { container } = render(<CompareSlider />);
    fireEvent.change(screen.getByRole("slider"), { target: { value: "80" } });
    const clipped = [...container.querySelectorAll<HTMLElement>("div")].find((div) => div.style.clipPath);
    expect(clipped!.style.clipPath).toContain("20%");
  });

  it("uses your images with alt text, or the described demo picture", () => {
    const { rerender } = render(<CompareSlider />);
    expect(screen.getByRole("img", { name: /pencil sketch/ })).toBeInTheDocument();
    rerender(<CompareSlider beforeImage="https://example.com/a.jpg" beforeAlt="Old kitchen" afterImage="/b.jpg" afterAlt="New kitchen" />);
    expect(screen.getByRole("img", { name: "Old kitchen" })).toHaveAttribute("src", "https://example.com/a.jpg");
    expect(screen.getByRole("img", { name: "New kitchen" })).toHaveAttribute("src", "/b.jpg");
  });
});
