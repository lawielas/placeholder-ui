import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ContactForm } from "./component";

const type = (name: string, value: string) => fireEvent.change(screen.getByRole("textbox", { name }), { target: { value } });

describe("ContactForm", () => {
  it("says what's missing and focuses the first problem", () => {
    const onSubmit = vi.fn();
    render(<ContactForm onSubmit={onSubmit} />);
    type("Name", "Ada");
    type("Email", "ada@");
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    const email = screen.getByRole("textbox", { name: "Email" });
    expect(email).toHaveFocus();
    expect(email).toHaveAccessibleDescription("That doesn't look like an email address.");
    expect(screen.getByRole("textbox", { name: "Message" })).toBeInvalid();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("sends once, then focuses the thank-you", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<ContactForm onSubmit={onSubmit} />);
    type("Name", " Ada ");
    type("Email", "ada@example.com");
    type("Message", "Hello");
    const button = screen.getByRole("button", { name: "Send message" });
    fireEvent.click(button);
    fireEvent.click(button);
    await waitFor(() => expect(screen.getByText("Thanks, we've got it").parentElement).toHaveFocus());
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ name: "Ada", email: "ada@example.com", topic: "A question", message: "Hello" });
  });

  it("keeps the message when sending fails", async () => {
    render(<ContactForm onSubmit={() => Promise.reject(new Error("offline"))} />);
    type("Name", "Ada");
    type("Email", "ada@example.com");
    type("Message", "Hello");
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("try again"));
    expect(screen.getByRole("textbox", { name: "Message" })).toHaveValue("Hello");
  });
});
