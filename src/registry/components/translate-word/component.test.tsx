import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TranslateWord } from "./component";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const WORDS = "en: hello\nes: hola\nar: مرحبًا";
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

  it("reserves the width of the longest word", () => {
    const { container } = render(<TranslateWord words={WORDS} />);
    expect(container.querySelectorAll(".inline-grid > .invisible")).toHaveLength(3);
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
});
