import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TranslateToggle } from "./component";

const PHRASES = [
  { lang: "en", text: "Good morning" },
  { lang: "fr", text: "Bonjour" },
  { lang: "ar", text: "صباح الخير" },
];

describe("TranslateToggle", () => {
  it("names each button in its own language, inside a labelled group", () => {
    render(<TranslateToggle phrases={PHRASES} />);
    const group = screen.getByRole("group", { name: "Choose a language" });
    const buttons = within(group).getAllByRole("button");
    expect(buttons.map((button) => button.textContent)).toEqual(["English", "Français", "العربية"]);
    expect(buttons[2]).toHaveAttribute("lang", "ar");
    expect(buttons[2]).toHaveAttribute("dir", "rtl");
    expect(buttons[0]).toHaveAttribute("aria-pressed", "true");
  });

  it("switches the sentence and its language when a button is pressed", () => {
    render(<TranslateToggle as="h1" phrases={PHRASES} />);
    fireEvent.click(screen.getByRole("button", { name: "Français" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("Bonjour");
    expect(screen.getByRole("button", { name: "Français" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "English" })).toHaveAttribute("aria-pressed", "false");
  });

  it("announces the new sentence in its own language, but not on load", () => {
    const { container } = render(<TranslateToggle phrases={PHRASES} />);
    const live = container.querySelector("[aria-live='polite']")!;
    expect(live).toBeEmptyDOMElement();

    fireEvent.click(screen.getByRole("button", { name: "العربية" }));
    expect(live).toHaveTextContent("صباح الخير");
    expect(live.firstElementChild).toHaveAttribute("lang", "ar");
    expect(live.firstElementChild).toHaveAttribute("dir", "rtl");
  });

  it("never changes on its own", () => {
    render(<TranslateToggle as="h2" phrases={PHRASES} />);
    expect(screen.getByRole("heading")).toHaveAccessibleName("Good morning");
    expect(screen.queryByRole("button", { name: /pause|play/i })).not.toBeInTheDocument();
  });

  it("can label buttons in English or by code", () => {
    const { rerender } = render(<TranslateToggle phrases={PHRASES} buttonLabel="english" />);
    expect(screen.getByRole("button", { name: "French" })).not.toHaveAttribute("lang");
    rerender(<TranslateToggle phrases={PHRASES} buttonLabel="code" />);
    expect(screen.getByRole("button", { name: "FR" })).toBeInTheDocument();
  });

  it("uses the custom group label", () => {
    render(<TranslateToggle phrases={PHRASES} groupLabel="Elegir idioma" />);
    expect(screen.getByRole("group", { name: "Elegir idioma" })).toBeInTheDocument();
  });
});
