import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { PricingSection } from "./component";

const plans = [
  { name: "Basic", price: 10, description: "For one", features: ["A", "B"], cta: "Buy Basic" },
  { name: "Pro", price: 20, description: "For many", features: ["C"], cta: "Buy Pro" },
];

describe("PricingSection", () => {
  it("lists each plan with its features and a named call to action", () => {
    render(<PricingSection plans={plans} featured={2} ctaHref="/signup" />);
    expect(screen.getByRole("heading", { name: "Basic", level: 3 })).toBeInTheDocument();
    expect(within(screen.getByRole("list", { name: "Basic includes" })).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Buy Pro, Pro plan" })).toHaveAttribute("href", "/signup");
    expect(screen.getByText("Most popular")).toBeInTheDocument();
  });

  it("switches to yearly prices with the discount", async () => {
    const user = userEvent.setup();
    render(<PricingSection plans={plans} yearlyDiscount={20} currency="$" />);
    expect(screen.getByText("$10")).toBeInTheDocument();

    const yearly = screen.getByRole("button", { name: /Yearly/ });
    await user.click(yearly);
    expect(yearly).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("$8")).toBeInTheDocument();
    expect(screen.getAllByText(/billed yearly/)).toHaveLength(2);
  });

  it("hides the billing switch when turned off", () => {
    render(<PricingSection plans={plans} showBillingToggle={false} />);
    expect(screen.queryByRole("group", { name: "Billing period" })).not.toBeInTheDocument();
  });
});
