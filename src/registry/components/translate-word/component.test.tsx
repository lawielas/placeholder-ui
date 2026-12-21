import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TranslateWord } from "./component";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const WORDS = [
  { lang: "en", text: "hello" },
  { lang: "es", text: "hola" },
  { lang: "ar", text: "مرحبًا" },
];
const shown = (container: HTMLElement) => container.querySelector("[data-phrase='shown']");

describe("TranslateWord", () => {
  it("reads the sentence once with the first word, tagged with its language", () => {
    render(<TranslateWord as="h1" prefix="Say" words={WORDS} suffix="to everyone." />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("Say hello to everyone.");
    expect(screen.getByText("hello", { selector: ".sr-only span" })).toHaveAttribute("lang", "en");
  });

  it("changes only the word, with its own lang and dir", () => {
    vi.useFakeTimers();
    const { container } = render(<TranslateWord prefix="Say" words={WORDS} suffix="now" interval={1000} />);
    act(() => vi.advanceTimersByTime(1000));
    expect(shown(container)).toHaveTextContent("hola");
    expect(shown(container)).toHaveAttribute("lang", "es");
    act(() => vi.advanceTimersByTime(1000));
    expect(shown(container)).toHaveAttribute("dir", "rtl");
    expect(container.querySelector("[aria-hidden='true']")).toHaveTextContent(/^Say .* now$/);
  });

  it("fits the slot to each word so the sentence closes up around short ones", () => {
    vi.useFakeTimers();
    // jsdom has no layout: give each word a width of 20px per character.
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return { width: [...(this.textContent ?? "")].length * 20 } as DOMRect;
    });
    const { container } = render(<TranslateWord words={[
      { lang: "en", text: "hello" },
      { lang: "es", text: "hola" },
      { lang: "fr", text: "bonjour" },
    ]} interval={1000} />);
    const slot = container.querySelector<HTMLElement>("[data-slot]")!;
    expect(slot.style.width).toBe("100px");
    act(() => vi.advanceTimersByTime(1000));
    expect(slot.style.width).toBe("80px");
    act(() => vi.advanceTimersByTime(1000));
    expect(slot.style.width).toBe("140px");
    expect(slot).toHaveClass("transition-[width]", "motion-reduce:transition-none");
    vi.restoreAllMocks();
  });

  it("has a pause button and starts paused with reduced motion", () => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const { container } = render(<TranslateWord words={WORDS} interval={1000} />);
    act(() => vi.advanceTimersByTime(4000));
    expect(shown(container)).toHaveTextContent("hello");

    fireEvent.click(screen.getByRole("button", { name: "Play translations" }));
    act(() => vi.advanceTimersByTime(1000));
    expect(shown(container)).toHaveTextContent("hola");
  });

  it("labels the current language", () => {
    vi.useFakeTimers();
    render(<TranslateWord words={WORDS} languageLabel="english" interval={1000} />);
    expect(screen.getByText("English")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText("Spanish")).toBeInTheDocument();
  });

  it("can hide the pause button", () => {
    render(<TranslateWord words={[
      { lang: "en", text: "hello" },
      { lang: "es", text: "hola" },
    ]} showPauseButton={false} />);
    expect(screen.queryByRole("button", { name: /translations/ })).not.toBeInTheDocument();
  });

  it("can be paused from outside with the paused prop", () => {
    vi.useFakeTimers();
    const { container, rerender } = render(<TranslateWord words={[
      { lang: "en", text: "hello" },
      { lang: "es", text: "hola" },
    ]} showPauseButton={false} paused interval={1000} />);
    act(() => vi.advanceTimersByTime(3000));
    expect(container.querySelector("[data-phrase='shown']")).toHaveAttribute("lang", "en");

    rerender(<TranslateWord words={[
      { lang: "en", text: "hello" },
      { lang: "es", text: "hola" },
    ]} showPauseButton={false} paused={false} interval={1000} />);
    act(() => vi.advanceTimersByTime(1000));
    expect(container.querySelector("[data-phrase='shown']")).toHaveAttribute("lang", "es");
  });
});
