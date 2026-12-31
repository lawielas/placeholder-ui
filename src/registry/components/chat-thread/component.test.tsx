import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ChatThread } from "./component";

const messages = [{ author: "Lena", text: "Hi", time: "09:00", mine: false }];
const field = () => screen.getByRole("textbox", { name: "Write a message" });
const write = (value: string) => fireEvent.change(field(), { target: { value } });

describe("ChatThread", () => {
  it("sends with Enter, keeps Shift+Enter for new lines, and ignores empty messages", () => {
    const onSend = vi.fn();
    render(<ChatThread messages={messages} onSend={onSend} />);
    fireEvent.keyDown(field(), { key: "Enter" });
    write("Hello ");
    fireEvent.keyDown(field(), { key: "Enter", shiftKey: true });
    expect(onSend).not.toHaveBeenCalled();
    fireEvent.keyDown(field(), { key: "Enter" });
    expect(onSend.mock.calls).toEqual([["Hello"]]);
    expect(screen.getByRole("log")).toHaveTextContent("You: Hello");
    expect(field()).toHaveValue("");
    expect(field()).toHaveFocus();
  });

  it("drops its stand-in when the real message arrives", () => {
    const { rerender } = render(<ChatThread messages={messages} />);
    write("Hello");
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    rerender(<ChatThread messages={[...messages, { author: "You", text: "Hello", time: "09:01", mine: true }]} />);
    expect(screen.getAllByText("Hello")).toHaveLength(1);
  });

  it("names a run of messages once, for the eye and the ear", () => {
    render(<ChatThread messages={[...messages, { ...messages[0], text: "Again" }]} />);
    expect(screen.getByText("Lena")).not.toHaveClass("sr-only");
    expect(screen.getByText("Lena:")).toHaveClass("sr-only");
  });
});
