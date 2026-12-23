import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

import { THEME_KEY, themeScript } from "@/config/theme";

import { ThemeSwitch } from "./theme-switch";

const html = document.documentElement;
const system = (dark: boolean) =>
  vi.stubGlobal("matchMedia", () => ({ matches: dark, addEventListener() {}, removeEventListener() {} }));

beforeEach(() => {
  localStorage.clear();
  delete html.dataset.theme;
  system(false);
});

it("saves a choice that differs from the system and forgets one that matches it", async () => {
  render(<ThemeSwitch />);
  const button = screen.getByRole("button", { name: "Dark theme" });
  fireEvent.click(button);
  expect(html.dataset.theme).toBe("dark");
  expect(localStorage.getItem(THEME_KEY)).toBe("dark");
  await vi.waitFor(() => expect(button).toHaveAttribute("aria-pressed", "true"));

  fireEvent.click(button);
  expect(html.dataset.theme).toBe("light");
  expect(localStorage.getItem(THEME_KEY)).toBeNull();
});

it("sets the theme before first paint: the saved choice, or the system's", () => {
  const run = () => new Function(themeScript)();
  system(true);
  run();
  expect(html.dataset.theme).toBe("dark");
  localStorage.setItem(THEME_KEY, "light");
  run();
  expect(html.dataset.theme).toBe("light");
});
