import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SignInForm } from "./component";

describe("SignInForm", () => {
  it("shows inline errors and focuses the first field to fix", async () => {
    const user = userEvent.setup();
    render(<SignInForm />);
    await user.click(screen.getAllByRole("button", { name: "Sign in" }).find((button) => button.getAttribute("type") === "submit")!);
    const email = screen.getByLabelText("Email");
    expect(email).toHaveFocus();
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAccessibleDescription("Enter your email address.");
  });

  it("names the password toggle and flips it", async () => {
    const user = userEvent.setup();
    render(<SignInForm />);
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toBeInTheDocument();
  });

  it("switches to sign up: a name field appears, the old view's extras go inert", async () => {
    const user = userEvent.setup();
    const { container } = render(<SignInForm />);
    expect(screen.getByLabelText("Name").closest("[inert]")).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "Create account", pressed: false }));
    expect(screen.getByRole("heading", { level: 1, name: "Create your account" })).toBeInTheDocument();
    expect(screen.getByLabelText("Name").closest("[inert]")).toBeNull();
    expect(screen.getByLabelText("Keep me signed in").closest("[inert]")).not.toBeNull();
    expect(screen.getByLabelText("Password")).toHaveAttribute("autocomplete", "new-password");
    expect(screen.queryByRole("link", { name: "Forgot password?" })).not.toBeInTheDocument();
    expect(container.querySelector('[role="status"]')).toHaveTextContent("Create your account.");
  });

  it("checks sign-up details, then hands them to onSubmit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SignInForm startWith="signup" onSubmit={onSubmit} showSwitch={false} />);
    const submit = () => user.click(screen.getAllByRole("button", { name: "Create account" })[0]);
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "short");
    await submit();
    expect(screen.getByLabelText("Name")).toHaveFocus();
    await user.type(screen.getByLabelText("Name"), "Ada");
    await submit();
    expect(screen.getByLabelText("Password")).toHaveAccessibleDescription("Use at least 8 characters.");
    await user.type(screen.getByLabelText("Password"), "-longer");
    await act(submit);
    expect(onSubmit).toHaveBeenCalledWith({ mode: "signup", name: "Ada", email: "ada@example.com", password: "short-longer", remember: false });
    expect(screen.getByRole("status")).toHaveTextContent("Creating your account…");
  });

  it("switches back from the link at the bottom", async () => {
    const user = userEvent.setup();
    render(<SignInForm startWith="signup" showSwitch={false} />);
    await user.click(screen.getByRole("button", { name: "Sign in" }));
    expect(screen.getByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
  });
});
