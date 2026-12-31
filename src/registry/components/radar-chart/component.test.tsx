import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RadarChart } from "./component";

const data = [
  { label: "Speed", values: [8, 3] },
  { label: "Price", values: [40] },
  { label: "Care", values: [5, 6] },
];

describe("RadarChart", () => {
  it("reads each measure with the arrow keys, going round", () => {
    const { container } = render(<RadarChart data={data} seriesNames={["A", "B"]} max={10} />);
    const chart = screen.getByRole("group", { name: /arrow keys/ });
    const live = container.querySelector("[aria-live]")!;
    fireEvent.focus(chart);
    expect(live).toHaveTextContent("Speed: A 8, B 3");
    fireEvent.keyDown(chart, { key: "ArrowLeft" });
    expect(live).toHaveTextContent("Care: A 5, B 6");
    fireEvent.blur(chart);
    expect(live).toHaveTextContent("");
  });

  it("stops at the outer ring and fills in missing values", () => {
    render(<RadarChart data={data} seriesNames={["A", "B"]} max={10} />);
    expect(screen.getByRole("row", { name: "Price 10 0", hidden: true })).toBeInTheDocument();
  });
});
