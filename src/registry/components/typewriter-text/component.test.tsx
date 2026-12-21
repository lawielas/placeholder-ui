import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TypewriterText } from "./component";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("TypewriterText", () => {
  it("gives screen readers the whole sentence and hides the animation", () => {
    render(<TypewriterText as="h1" prefix="We build" phrases={["apps", "sites"]} />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("We build apps, sites");
    expect(screen.getByText("We build apps, sites")).toHaveClass("sr-only");
  });

  it("starts fully typed, then deletes and types the next phrase", () => {
    vi.useFakeTimers();
    const { container } = render(
      <TypewriterText prefix="" phrases={["ab", "cd"]} typingSpeed={50} deletingSpeed={50} pause={100} cursor={false} />,
    );
    const visible = () => container.querySelector("[aria-hidden='true']")!.textContent;
    // Each step is scheduled after the previous render, so advance one at a time.
    const step = (ms: number) => act(() => vi.advanceTimersByTime(ms));

    expect(visible()).toBe("ab");
    step(100); // pause, then start deleting
    step(50);
    expect(visible()).toBe("a");
    step(50);
    expect(visible()).toBe("");
    step(50); // move to the next phrase
    step(50);
    expect(visible()).toBe("c");
    step(50);
    expect(visible()).toBe("cd");
  });

  it("shows the first phrase without typing when reduced motion is on", () => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const { container } = render(<TypewriterText prefix="" phrases={["hello", "world"]} cursor={false} />);

    act(() => vi.advanceTimersByTime(10_000));
    expect(container.querySelector("[aria-hidden='true']")!.textContent).toBe("hello");
  });
});
