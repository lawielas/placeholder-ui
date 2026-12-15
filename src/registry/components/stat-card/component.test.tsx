import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StatCard } from "./component";

describe("StatCard", () => {
  it("pairs the label and value in a description list", () => {
    render(<StatCard label="Revenue" value="$1,200" />);

    expect(screen.getByRole("term")).toHaveTextContent("Revenue");
    expect(screen.getByRole("definition")).toHaveTextContent("$1,200");
  });

  it("describes the trend in words for screen readers", () => {
    const { rerender } = render(<StatCard trend="up" change="5%" />);
    expect(screen.getByText(/Increased by/)).toHaveClass("sr-only");

    rerender(<StatCard trend="down" change="5%" />);
    expect(screen.getByText(/Decreased by/)).toBeInTheDocument();
  });

  it("hides the change row when change is empty", () => {
    render(<StatCard change="" changeLabel="this month" />);
    expect(screen.queryByText("this month")).not.toBeInTheDocument();
  });
});
