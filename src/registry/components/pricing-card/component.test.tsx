import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PricingCard } from "./component";

describe("PricingCard", () => {
  it("names both lists, so what's missing isn't only a color", () => {
    render(<PricingCard plan="Team" features={["A", "B"]} missing={["C"]} />);
    expect(within(screen.getByRole("list", { name: "Included in Team" })).getAllByRole("listitem")).toHaveLength(2);
    expect(within(screen.getByRole("list", { name: "Not included in Team" })).getByText("C")).toBeInTheDocument();
  });

  it("ties the button to its plan", () => {
    render(<PricingCard plan="Team" buttonHref="/buy" missing={[]} />);
    expect(screen.getByRole("link")).toHaveAccessibleDescription("Team");
    expect(screen.getAllByRole("list")).toHaveLength(1);
  });
});
