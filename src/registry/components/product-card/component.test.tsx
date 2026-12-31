import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ProductCard } from "./component";

describe("ProductCard", () => {
  it("adds the chosen option and says so", () => {
    const onAdd = vi.fn();
    render(<ProductCard title="Shirt" choices={["S", "M"]} onAdd={onAdd} />);
    fireEvent.click(screen.getByRole("radio", { name: "M" }));
    fireEvent.click(screen.getByRole("button", { name: "Add to cart" }));
    expect(onAdd).toHaveBeenCalledWith("M");
    expect(screen.getByRole("status")).toHaveTextContent("Shirt Size M added");
    fireEvent.click(screen.getByRole("radio", { name: "S" }));
    expect(screen.getByRole("button", { name: "Add to cart" })).toBeInTheDocument();
  });

  it("reads a sale as was and now, and only when it is one", () => {
    const { rerender } = render(<ProductCard price={49} oldPrice={68} />);
    expect(screen.getByText("$68")).toHaveTextContent("Was $68");
    rerender(<ProductCard price={49} oldPrice={20} />);
    expect(screen.queryByText(/^Was/, { selector: ".sr-only" })).toBeNull();
  });

  it("toggles saving", () => {
    render(<ProductCard title="Shirt" />);
    const save = screen.getByRole("button", { name: "Save Shirt" });
    fireEvent.click(save);
    expect(save).toHaveAttribute("aria-pressed", "true");
  });
});
