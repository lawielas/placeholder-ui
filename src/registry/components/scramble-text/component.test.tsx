import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ScrambleText } from "./component";

afterEach(() => vi.useRealTimers());

describe("ScrambleText", () => {
  it("gives screen readers the real text only", () => {
    render(<ScrambleText as="h1" text="Secret" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Secret");
    expect(screen.getByText("Secret", { selector: ".sr-only" })).toBeInTheDocument();
  });

  it("scrambles, then settles on the real text", async () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
    const { container } = render(<ScrambleText text="Hello there" duration={1000} startOnView={false} />);
    const visual = () => container.querySelector("[aria-hidden='true']")!.textContent;

    act(() => vi.advanceTimersByTime(500));
    expect(visual()).not.toBe("Hello there");
    expect(visual()).toHaveLength("Hello there".length);
    expect(visual()!.startsWith("Hello")).toBe(true);

    act(() => vi.advanceTimersByTime(600));
    expect(visual()).toBe("Hello there");
  });

  it("replays on hover when enabled", () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
    const { container } = render(<ScrambleText text="Again" duration={500} startOnView={false} />);
    act(() => vi.advanceTimersByTime(600));
    const heading = container.firstElementChild as HTMLElement;

    fireEvent.pointerEnter(heading);
    act(() => vi.advanceTimersByTime(100));
    expect(container.querySelector("[aria-hidden='true']")!.textContent).not.toBe("Again");
  });
});
