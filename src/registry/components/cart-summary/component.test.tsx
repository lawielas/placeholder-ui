import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CartSummary } from "./component";

const items = [
  { name: "Mug", detail: "", price: 10.1, quantity: 3 },
  { name: "Tea", detail: "", price: 5, quantity: 1 },
];
const total = () => screen.getByText("Total").nextSibling;

describe("CartSummary", () => {
  it("adds up without rounding drift", () => {
    render(<CartSummary items={items} shipping={6} freeShippingOver={0} taxPercent={10} />);
    // 35.30 + 6 + 3.53
    expect(total()).toHaveTextContent("$44.83");
  });

  it("changes quantities and announces the new total", () => {
    const onQuantityChange = vi.fn();
    render(<CartSummary items={items} shipping={0} freeShippingOver={0} taxPercent={0} onQuantityChange={onQuantityChange} />);
    const tea = within(screen.getByRole("group", { name: "Quantity of Tea" }));
    fireEvent.click(tea.getByRole("button", { name: "One less" }));
    expect(onQuantityChange).not.toHaveBeenCalled();
    fireEvent.click(tea.getByRole("button", { name: "One more" }));
    expect(screen.getByRole("status")).toHaveTextContent("Tea: 2. Total $40.30.");
  });

  it("keeps focus in the cart when a line goes, and ends with a way back", () => {
    const onCheckout = vi.fn();
    render(<CartSummary items={items} onCheckout={onCheckout} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove Mug" }));
    expect(screen.getByRole("heading")).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Go to checkout" }));
    expect(onCheckout).toHaveBeenCalledWith([items[1]]);
    fireEvent.click(screen.getByRole("button", { name: "Remove Tea" }));
    expect(screen.getByRole("link", { name: "Keep shopping" })).toBeInTheDocument();
  });

  it("knows when shipping is free, and that yen have no cents", () => {
    render(
      <CartSummary
        items={[{ name: "Tea", detail: "", price: 1200, quantity: 1 }]}
        currency="JPY"
        shipping={500}
        freeShippingOver={1000}
        taxPercent={0}
      />,
    );
    expect(screen.getByText("You get free shipping.")).toBeInTheDocument();
    expect(total()).toHaveTextContent("¥1,200");
  });
});
