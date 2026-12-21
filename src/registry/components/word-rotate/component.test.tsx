import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { WordRotate } from "./component";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const activeWord = (container: HTMLElement) =>
  [...container.querySelectorAll("[aria-hidden='true'] .inline-grid > span")].find((span) =>
    span.className.includes("opacity-100"),
  )?.textContent;

describe("WordRotate", () => {
  it("reads the sentence once for screen readers", () => {
    render(<WordRotate as="h1" prefix="Build" words={["fast", "well"]} suffix="today" />);
    expect(screen.getByText("Build fast, well today")).toHaveClass("sr-only");
  });

  it("cycles through the words on an interval", () => {
    vi.useFakeTimers();
    const { container } = render(<WordRotate words={["one", "two", "three"]} interval={1000} />);

    expect(activeWord(container)).toBe("one");
    act(() => vi.advanceTimersByTime(1000));
    expect(activeWord(container)).toBe("two");
    act(() => vi.advanceTimersByTime(2000));
    expect(activeWord(container)).toBe("one");
  });

  it("stacks every word in one grid cell so the width doesn't jump", () => {
    const { container } = render(<WordRotate words={["a", "much longer word"]} />);
    const words = container.querySelectorAll(".inline-grid > span");
    words.forEach((word) => expect(word.className).toContain("[grid-area:1/1]"));
  });

  it("stays on the first word with reduced motion", () => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const { container } = render(<WordRotate words={["one", "two"]} interval={1000} />);

    act(() => vi.advanceTimersByTime(5000));
    expect(activeWord(container)).toBe("one");
  });
});
