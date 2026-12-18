import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SparkleText } from "./component";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("SparkleText", () => {
  it("renders plain text on the server (no sparkles)", () => {
    const html = renderToString(<SparkleText as="h2" text="Magic" />);
    expect(html).toContain("Magic");
    expect(html).not.toContain("<svg");
  });

  it("adds decorative sparkles over time, keeping only the visible ones", () => {
    vi.useFakeTimers();
    const { container } = render(<SparkleText as="h2" text="Magic" frequency={300} />);
    expect(screen.getByRole("heading", { name: "Magic" })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(300 * 10));
    const sparkles = container.querySelectorAll("[aria-hidden='true'] svg");
    expect(sparkles.length).toBeGreaterThan(0);
    expect(sparkles.length).toBeLessThanOrEqual(Math.ceil(900 / 300) + 1);
  });

  it("shows no sparkles with reduced motion", () => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const { container } = render(<SparkleText />);
    act(() => vi.advanceTimersByTime(5000));
    expect(container.querySelectorAll("svg")).toHaveLength(0);
  });
});
