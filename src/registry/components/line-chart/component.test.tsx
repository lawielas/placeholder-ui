import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LineChart } from "./component";

const DATA = [
  { label: "W1", values: [100, 80] },
  { label: "W2", values: [150, 90] },
  { label: "W3", values: [300, 120] },
];

describe("LineChart", () => {
  it("summarises each series from first to last", () => {
    render(<LineChart title="Visitors" data={DATA} seriesNames={["This year", "Last year"]} compact={false} />);
    expect(screen.getByRole("group", { name: /arrow keys/ })).toHaveAccessibleDescription(
      "Visitors, W1 to W3. This year: from 100 to 300; Last year: from 80 to 120.",
    );
  });

  it("draws one 2px line per series", () => {
    const { container } = render(<LineChart data={DATA} />);
    const lines = container.querySelectorAll("[data-line]");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toHaveAttribute("stroke-width", "2");
  });

  it("smooth curves are cubic; straight lines are not", () => {
    const { container, rerender } = render(<LineChart data={DATA} curve="smooth" />);
    expect(container.querySelector("[data-line]")!.getAttribute("d")).toContain("C");
    rerender(<LineChart data={DATA} curve="straight" />);
    expect(container.querySelector("[data-line]")!.getAttribute("d")).not.toContain("C");
  });

  it("moves the crosshair with the keyboard and reads every series", () => {
    const { container } = render(<LineChart data={DATA} seriesNames={["This year", "Last year"]} compact={false} />);
    const chart = screen.getByRole("group", { name: /arrow keys/ });
    const live = container.querySelector("[aria-live]")!;
    fireEvent.focus(chart);
    expect(live).toHaveTextContent("W3: This year 300, Last year 120");
    fireEvent.keyDown(chart, { key: "Home" });
    expect(live).toHaveTextContent("W1: This year 100, Last year 80");
  });

  it("labels the latest value for a single series", () => {
    const { container } = render(<LineChart data={[
      { label: "A", values: [10] },
      { label: "B", values: [20] },
    ]} compact={false} />);
    expect([...container.querySelectorAll("svg text")].map((text) => text.textContent)).toContain("20");
  });

  it("can be a plain line without the area", () => {
    const { container } = render(<LineChart data={DATA} variant="line" />);
    expect(container.querySelector("linearGradient")).toBeNull();
  });
});
