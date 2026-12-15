import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { PasswordInput, scorePassword } from "./component";

describe("scorePassword", () => {
  it("scores 0 for empty and up to 4 for a strong password", () => {
    expect(scorePassword("", 8).score).toBe(0);
    expect(scorePassword("abc", 8).score).toBe(0);
    expect(scorePassword("abcdefgh", 8).score).toBe(1);
    expect(scorePassword("Abcdefgh", 8).score).toBe(2);
    expect(scorePassword("Abcdefg1", 8).score).toBe(3);
    expect(scorePassword("Abcdef1!", 8).score).toBe(4);
  });
});

describe("PasswordInput", () => {
  it("is a labelled password field described by its strength and rules", () => {
    render(<PasswordInput label="New password" />);
    const input = screen.getByLabelText("New password");

    expect(input).toHaveAttribute("type", "password");
    expect(input).toHaveAttribute("autocomplete", "new-password");
    expect(input).toHaveAccessibleDescription(/Strength: enter a password/);
  });

  it("updates strength and rules as you type", async () => {
    const user = userEvent.setup();
    render(<PasswordInput label="Password" minLength={8} />);

    await user.type(screen.getByLabelText("Password"), "Abcdef1!");

    expect(screen.getByText("Strength: Strong")).toBeInTheDocument();
    expect(screen.getByText("At least 8 characters").textContent).toContain("(met)");
  });

  it("shows and hides the password with a toggle", async () => {
    const user = userEvent.setup();
    render(<PasswordInput label="Password" />);
    const toggle = screen.getByRole("button", { name: "Show password" });

    await user.click(toggle);
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
    expect(toggle).toHaveAttribute("aria-pressed", "true");

    await user.click(toggle);
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
  });
});
