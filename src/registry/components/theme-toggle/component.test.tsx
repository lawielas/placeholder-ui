import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ThemeToggle } from "./component";

afterEach(() => {
  document.documentElement.classList.remove("dark");
  document.documentElement.style.colorScheme = "";
});

describe("ThemeToggle", () => {
  it("is a toggle button with a stable name", () => {
    render(<ThemeToggle label="Dark mode" />);
    const button = screen.getByRole("button", { name: "Dark mode" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(button);
    expect(screen.getByRole("button", { name: "Dark mode" })).toHaveAttribute("aria-pressed", "true");
  });

  it("reports the theme and can start dark", () => {
    const onThemeChange = vi.fn();
    render(<ThemeToggle startDark onThemeChange={onThemeChange} />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button"));
    expect(onThemeChange).toHaveBeenCalledWith("light");
  });

  it("only touches the page when asked", () => {
    const { rerender } = render(<ThemeToggle />);
    fireEvent.click(screen.getByRole("button"));
    expect(document.documentElement).not.toHaveClass("dark");

    rerender(<ThemeToggle key="apply" applyToPage />);
    fireEvent.click(screen.getByRole("button"));
    expect(document.documentElement).toHaveClass("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
  });
});
