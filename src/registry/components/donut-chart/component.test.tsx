import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DonutChart } from "./component";

describe("DonutChart", () => {
  it("shows the total, and shares that always add up to 100", () => {
    render(<DonutChart data={[
      { label: "A", value: 1 },
      { label: "B", value: 1 },
      { label: "C", value: 1 },
    ]} compact={false} />);
    expect(screen.getByRole("group")).toHaveAccessibleDescription(/Total 3\. A 34%, B 33%, C 33%\./);
  });

  it("lists every slice with its value and share", () => {
    render(<DonutChart data={[
      { label: "Search", value: 4200 },
      { label: "Direct", value: 2800 },
    ]} />);
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Search4.2K · 60%");
    expect(items[1]).toHaveTextContent("Direct2.8K · 40%");
  });

  it("reads slices with the arrow keys, wrapping around", () => {
    const { container } = render(<DonutChart data={[
      { label: "A", value: 3 },
      { label: "B", value: 1 },
    ]} compact={false} />);
    const chart = screen.getByRole("group");
    const live = container.querySelector("[aria-live]")!;
    fireEvent.focus(chart);
    expect(live).toHaveTextContent("A: 3, 75%");
    fireEvent.keyDown(chart, { key: "ArrowRight" });
    expect(live).toHaveTextContent("B: 1, 25%");
    fireEvent.keyDown(chart, { key: "ArrowRight" });
    expect(live).toHaveTextContent("A: 3, 75%");
  });

  it("leaves a gap between slices and draws at most eight", () => {
    const data = Array.from({ length: 10 }, (_, index) => ({ label: `S${index}`, value: index + 1 }));
    const { container } = render(<DonutChart data={data} />);
    const slices = container.querySelectorAll("[data-slice]");
    expect(slices).toHaveLength(8);
    const [dash, rest] = slices[0].getAttribute("stroke-dasharray")!.split(" ").map(Number);
    expect(dash).toBeLessThan(rest);
  });
});
