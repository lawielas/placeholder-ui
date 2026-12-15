import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { FloatingLabelInput } from "./component";

describe("FloatingLabelInput", () => {
  it("labels the input and links the helper text", () => {
    render(<FloatingLabelInput label="Email" helperText="We won't spam you." />);

    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAccessibleDescription("We won't spam you.");
  });

  it("uses a blank placeholder so the label can float with CSS only", () => {
    render(<FloatingLabelInput />);
    expect(screen.getByRole("textbox")).toHaveAttribute("placeholder", " ");
  });

  it("respects a custom id", () => {
    render(<FloatingLabelInput id="signup-email" label="Email" />);
    expect(screen.getByLabelText("Email")).toHaveAttribute("id", "signup-email");
  });

  it("accepts typing and native input props", async () => {
    const user = userEvent.setup();
    render(<FloatingLabelInput type="text" label="Name" name="name" required />);
    const input = screen.getByLabelText("Name");

    await user.type(input, "Ada");

    expect(input).toHaveValue("Ada");
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("name", "name");
  });

  it("omits the helper when empty", () => {
    render(<FloatingLabelInput label="Name" helperText="" />);
    expect(screen.getByLabelText("Name")).not.toHaveAttribute("aria-describedby");
  });
});
