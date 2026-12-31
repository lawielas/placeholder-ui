import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { NewsletterSignup } from "./component";

const submit = (email: string) => {
  fireEvent.change(screen.getByRole("textbox", { name: "Email" }), { target: { value: email } });
  fireEvent.click(screen.getByRole("button"));
};

describe("NewsletterSignup", () => {
  it("explains a wrong address and returns focus to it", () => {
    const onSubmit = vi.fn();
    render(<NewsletterSignup onSubmit={onSubmit} />);
    submit("nope");
    expect(screen.getByRole("textbox")).toHaveFocus();
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(/doesn't look like/);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("announces success", async () => {
    const onSubmit = vi.fn();
    render(<NewsletterSignup onSubmit={onSubmit} />);
    submit(" ada@example.com ");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("You're in"));
    expect(onSubmit).toHaveBeenCalledWith("ada@example.com");
  });

  it("asks to try again when saving fails", async () => {
    render(<NewsletterSignup onSubmit={() => Promise.reject(new Error("x"))} />);
    submit("ada@example.com");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("try again"));
  });
});
