import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TranslateText } from "./component";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const PHRASES = [
  { lang: "en", text: "Hello world" },
  { lang: "es", text: "Hola mundo" },
  { lang: "ar", text: "مرحبا بالعالم" },
];
const shown = (container: HTMLElement) => container.querySelector("[data-phrase='shown']");

describe("TranslateText", () => {
  it("gives screen readers the first phrase once, in its language", () => {
    render(<TranslateText as="h1" phrases={PHRASES} />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveAccessibleName("Hello world");
    expect(screen.getByText("Hello world", { selector: ".sr-only" })).toHaveAttribute("lang", "en");
  });

  it("tags each phrase with lang, and right-to-left scripts with dir=rtl", () => {
    vi.useFakeTimers();
    const { container } = render(<TranslateText phrases={PHRASES} interval={1000} />);
    act(() => vi.advanceTimersByTime(1000));
    act(() => vi.advanceTimersByTime(1000));
    expect(shown(container)).toHaveAttribute("lang", "ar");
    expect(shown(container)).toHaveAttribute("dir", "rtl");
    expect(shown(container)).toHaveTextContent("مرحبا بالعالم");
  });

  it("cycles through the translations", () => {
    vi.useFakeTimers();
    const { container } = render(<TranslateText phrases={PHRASES} interval={1000} />);
    expect(shown(container)).toHaveTextContent("Hello world");
    act(() => vi.advanceTimersByTime(1000));
    expect(shown(container)).toHaveTextContent("Hola mundo");
    expect(container.querySelector("[data-phrase='exit']")).toHaveTextContent("Hello world");
  });

  it("reserves the space of every translation so the layout doesn't jump", () => {
    const { container } = render(<TranslateText phrases={PHRASES} />);
    expect(container.querySelectorAll("[aria-hidden='true'] > .invisible")).toHaveLength(3);
  });

  it("pauses and plays with the button (WCAG 2.2.2)", () => {
    vi.useFakeTimers();
    const { container } = render(<TranslateText phrases={PHRASES} interval={1000} />);
    fireEvent.click(screen.getByRole("button", { name: "Pause translations" }));
    act(() => vi.advanceTimersByTime(5000));
    expect(shown(container)).toHaveTextContent("Hello world");

    fireEvent.click(screen.getByRole("button", { name: "Play translations" }));
    act(() => vi.advanceTimersByTime(1000));
    expect(shown(container)).toHaveTextContent("Hola mundo");
  });

  it("pauses while a mouse hovers", () => {
    vi.useFakeTimers();
    const { container } = render(<TranslateText phrases={PHRASES} interval={1000} />);
    fireEvent.pointerEnter(container.firstElementChild!, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(3000));
    expect(shown(container)).toHaveTextContent("Hello world");
  });

  it("starts paused with reduced motion", () => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const { container } = render(<TranslateText phrases={PHRASES} interval={1000} />);
    act(() => vi.advanceTimersByTime(5000));
    expect(shown(container)).toHaveTextContent("Hello world");
    expect(screen.getByRole("button", { name: "Play translations" })).toBeInTheDocument();
  });

  it("deletes and retypes with the typewriter effect", () => {
    vi.useFakeTimers();
    const { container } = render(<TranslateText phrases={[
      { lang: "en", text: "Hi" },
      { lang: "es", text: "Hola" },
    ]} effect="typewriter" interval={1000} />);
    act(() => vi.advanceTimersByTime(1000));
    act(() => vi.advanceTimersByTime(30));
    expect(shown(container)).toHaveTextContent(/^H$/);
    for (let index = 0; index < 8; index++) act(() => vi.advanceTimersByTime(60));
    expect(shown(container)).toHaveTextContent("Hola");
    expect(shown(container)).toHaveAttribute("lang", "es");
  });

  it("cascades word by word, or character by character without spaces", () => {
    vi.useFakeTimers();
    const { container } = render(<TranslateText phrases={[
      { lang: "en", text: "Hello world" },
      { lang: "ja", text: "こんにちは" },
    ]} effect="cascade" interval={1000} />);
    act(() => vi.advanceTimersByTime(1000));
    expect(shown(container)!.querySelectorAll(".inline-block")).toHaveLength(5);
    act(() => vi.advanceTimersByTime(1000));
    expect(shown(container)!.querySelectorAll(".inline-block")).toHaveLength(2);
  });

  it("names languages natively, in English, or not at all", () => {
    const { rerender } = render(<TranslateText phrases={[
      { lang: "es", text: "Hola" },
      { lang: "en", text: "Hi" },
    ]} />);
    expect(screen.getByText("Español")).toHaveAttribute("lang", "es");
    rerender(<TranslateText phrases={[
      { lang: "es", text: "Hola" },
      { lang: "en", text: "Hi" },
    ]} languageLabel="english" />);
    expect(screen.getByText("Spanish")).toBeInTheDocument();
    rerender(<TranslateText phrases={[
      { lang: "es", text: "Hola" },
      { lang: "en", text: "Hi" },
    ]} languageLabel="none" />);
    expect(screen.queryByText("Spanish")).not.toBeInTheDocument();
  });

  it("can hide the pause button", () => {
    render(<TranslateText phrases={[
      { lang: "en", text: "Hello" },
      { lang: "es", text: "Hola" },
    ]} showPauseButton={false} />);
    expect(screen.queryByRole("button", { name: /translations/ })).not.toBeInTheDocument();
  });

  it("can be paused from outside with the paused prop", () => {
    vi.useFakeTimers();
    const { container, rerender } = render(<TranslateText phrases={[
      { lang: "en", text: "Hello" },
      { lang: "es", text: "Hola" },
    ]} showPauseButton={false} paused interval={1000} />);
    act(() => vi.advanceTimersByTime(3000));
    expect(container.querySelector("[data-phrase='shown']")).toHaveAttribute("lang", "en");

    rerender(<TranslateText phrases={[
      { lang: "en", text: "Hello" },
      { lang: "es", text: "Hola" },
    ]} showPauseButton={false} paused={false} interval={1000} />);
    act(() => vi.advanceTimersByTime(1000));
    expect(container.querySelector("[data-phrase='shown']")).toHaveAttribute("lang", "es");
  });
});
