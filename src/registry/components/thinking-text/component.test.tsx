import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ThinkingText } from "./component";

afterEach(() => {
  vi.unstubAllGlobals();
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
});

describe("ThinkingText", () => {
  it("is a polite status with the sentence once; letters are hidden", () => {
    const { container } = render(<ThinkingText text="Working on it" />);
    expect(screen.getByRole("status")).toHaveTextContent("Working on it");
    expect(container.querySelector("[aria-hidden='true']")).toBeInTheDocument();
    expect(container.querySelectorAll("[data-letter]")).toHaveLength("Workingonit".length);
  });

  it("keeps each word together so lines only wrap between words", () => {
    const { container } = render(<ThinkingText text="One two" />);
    const words = container.querySelectorAll(".whitespace-nowrap");
    expect([...words].map((word) => word.textContent)).toEqual(["One", "two"]);
  });

  it("runs one synchronized timeline per letter, peaking in order", () => {
    const animate = vi.fn(() => ({ cancel: vi.fn() }));
    Object.defineProperty(HTMLElement.prototype, "animate", { value: animate, configurable: true });
    render(<ThinkingText text="abc" speed={100} width={2} pause={0} />);
    expect(animate).toHaveBeenCalledTimes(3);
    const durations = animate.mock.calls.map((call) => (call as unknown as [unknown, { duration: number }])[1].duration);
    expect(new Set(durations).size).toBe(1);
    const peaks = animate.mock.calls.map((call) => (call as unknown as [{ offset: number; color: string }[]])[0][2].offset);
    expect(peaks).toEqual([...peaks].sort((a, b) => a - b));
    expect(peaks[0]).toBeLessThan(peaks[2]);
  });

  it("stays still with reduced motion or when animation is off", () => {
    const animate = vi.fn(() => ({ cancel: vi.fn() }));
    Object.defineProperty(HTMLElement.prototype, "animate", { value: animate, configurable: true });
    render(<ThinkingText animate={false} />);
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    render(<ThinkingText />);
    expect(animate).not.toHaveBeenCalled();
  });
});
