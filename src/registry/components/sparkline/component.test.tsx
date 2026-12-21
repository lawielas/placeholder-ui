import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Sparkline } from "./component";

describe("Sparkline", () => {
  it("describes the trend for screen readers", () => {
    render(<Sparkline label="Revenue" data={[10, 12, 15]} prefix="$" suffix="" />);
    expect(screen.getByRole("img", { name: "Revenue: from $10 to $15, up 50.0%. Low $10, high $15." })).toBeInTheDocument();
  });

  it("shows the change with an arrow and sign, colored by whether up is good", () => {
    const { container, rerender } = render(<Sparkline data={[10, 15]} goodColor="#047857" badColor="#B91C1C" />);
    const change = () => container.querySelector("span.text-xs")!;
    expect(change()).toHaveTextContent("+50.0%");
    expect(change()).toHaveStyle({ color: "#047857" });
    rerender(<Sparkline data={[10, 15]} upIsGood={false} goodColor="#047857" badColor="#B91C1C" />);
    expect(change()).toHaveStyle({ color: "#B91C1C" });
    rerender(<Sparkline data={[20, 15]} />);
    expect(change()).toHaveTextContent("−25.0%");
  });

  it("steps through points with the arrow keys", () => {
    const { container } = render(<Sparkline data={[1, 2, 3]} prefix="" suffix="" />);
    const chart = screen.getByRole("img");
    fireEvent.keyDown(chart, { key: "Home" });
    expect(container.querySelector("[aria-live]")).toHaveTextContent("Point 1 of 3: 1");
    fireEvent.keyDown(chart, { key: "ArrowRight" });
    expect(container.querySelector("[aria-live]")).toHaveTextContent("Point 2 of 3: 2");
  });
});
