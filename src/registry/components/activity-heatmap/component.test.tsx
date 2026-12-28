import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ActivityHeatmap } from "./component";

const props = {
  columns: ["AM", "PM"],
  data: [
    { label: "Mon", values: [0, 100] },
    { label: "Tue", values: [50] },
  ],
};

describe("ActivityHeatmap", () => {
  it("is a table with row and column headers", () => {
    render(<ActivityHeatmap {...props} />);
    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["AM", "PM"]);
    expect(screen.getByRole("row", { name: "Tue 50 0" })).toBeInTheDocument();
  });

  it("keeps values for screen readers when they're hidden", () => {
    render(<ActivityHeatmap {...props} showValues={false} />);
    expect(screen.getByText("100")).toHaveClass("sr-only");
  });

  it("picks readable text for each shade, even when every value is the same", () => {
    render(<ActivityHeatmap {...props} lowColor="#FFFFFF" highColor="#000000" />);
    expect(screen.getByRole("cell", { name: "100" })).toHaveStyle({ color: "rgb(255, 255, 255)" });
    expect(screen.getAllByRole("cell", { name: "0" })[0]).toHaveStyle({ color: "rgb(0, 0, 0)" });
    const { container } = render(<ActivityHeatmap columns={["A"]} data={[{ label: "x", values: [3] }]} />);
    expect(container.innerHTML).not.toContain("NaN");
  });
});
