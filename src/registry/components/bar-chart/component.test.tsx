import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BarChart } from "./component";

afterEach(() => {
  vi.unstubAllGlobals();
  delete (SVGElement.prototype as { animate?: unknown }).animate;
});

const DATA = [
  { label: "Jan", values: [4200, 2600] },
  { label: "Feb", values: [5100, 2900] },
  { label: "Mar", values: [7400, 3100] },
];

describe("BarChart", () => {
  it("is a focusable, labelled chart with a summary", () => {
    render(<BarChart title="Revenue" data={DATA} seriesNames={["Revenue", "Costs"]} />);
    const chart = screen.getByRole("group", { name: /Revenue\. Use the arrow keys/ });
    expect(chart).toHaveAttribute("tabindex", "0");
    expect(chart).toHaveAccessibleDescription(/3 bar groups, Jan to Mar, comparing Revenue and Costs\. Highest: Mar Revenue at \$7\.4K/);
  });

  it("uses round axis ticks and labels only the highest bar", () => {
    const { container } = render(<BarChart data={DATA} />);
    const texts = [...container.querySelectorAll("svg text")].map((text) => text.textContent);
    expect(texts).toEqual(expect.arrayContaining(["$0", "$2K", "$4K", "$6K", "$8K"]));
    expect(texts.filter((text) => text === "$7.4K")).toHaveLength(1);
  });

  it("reads each group aloud with the arrow keys", () => {
    const { container } = render(<BarChart data={DATA} seriesNames={["Revenue", "Costs"]} />);
    const chart = screen.getByRole("group", { name: /arrow keys/ });
    const live = container.querySelector("[aria-live]")!;
    fireEvent.focus(chart);
    expect(live).toHaveTextContent("Jan: Revenue $4.2K, Costs $2.6K");
    fireEvent.keyDown(chart, { key: "End" });
    expect(live).toHaveTextContent("Mar: Revenue $7.4K, Costs $3.1K");
    fireEvent.keyDown(chart, { key: "ArrowLeft" });
    expect(live).toHaveTextContent("Feb");
  });

  it("has a data table with every value", () => {
    render(<BarChart data={DATA} seriesNames={["Revenue", "Costs"]} compact={false} />);
    const table = screen.getByRole("table", { hidden: true });
    expect(within(table).getAllByRole("row", { hidden: true })).toHaveLength(4);
    expect(within(table).getByText("$7,400")).toBeInTheDocument();
  });

  it("stacks segments with a gap, rounding only the top one", () => {
    const { container } = render(<BarChart data={[
      { label: "A", values: [50, 50] },
    ]} mode="stacked" animate={false} />);
    const [lower, upper] = [...container.querySelectorAll("[data-column] path")].map((path) => path.getAttribute("d")!);
    expect(lower).not.toContain("Q");
    expect(upper).toContain("Q");
  });

  it("only legends two or more series", () => {
    const { container, rerender } = render(<BarChart data={[
      { label: "A", values: [1] },
      { label: "B", values: [2] },
    ]} seriesNames={["Sales"]} />);
    expect(container.querySelector("figcaption [aria-hidden]")).toBeNull();
    rerender(<BarChart data={DATA} seriesNames={["Revenue", "Costs"]} />);
    expect(container.querySelector("figcaption")).toHaveTextContent("RevenueCosts");
  });

  it("grows bars in, but not with reduced motion", () => {
    const animate = vi.fn(() => ({ cancel: vi.fn() }));
    Object.defineProperty(SVGElement.prototype, "animate", { value: animate, configurable: true });
    const { unmount } = render(<BarChart data={DATA} />);
    expect(animate).toHaveBeenCalledTimes(3);
    unmount();
    animate.mockClear();
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    render(<BarChart data={DATA} />);
    expect(animate).not.toHaveBeenCalled();
  });
});
