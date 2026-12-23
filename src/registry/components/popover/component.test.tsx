import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Popover } from "./component";

describe("Popover", () => {
  it("opens a named non-modal dialog with focus on the field", () => {
    render(<Popover />);
    const trigger = screen.getByRole("button", { name: "Invite" });
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog", { name: "Invite to this board" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email address")).toHaveFocus();
  });

  it("sends the form and announces it", () => {
    const onSubmit = vi.fn();
    render(<Popover onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole("button", { name: "Invite" }));
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "a@b.co" } });
    fireEvent.submit(screen.getByLabelText("Email address").closest("form")!);
    expect(onSubmit).toHaveBeenCalledWith("a@b.co");
    expect(screen.getByRole("status")).toHaveTextContent("Invite sent.");
  });

  it("closes on Escape and returns focus to the button", () => {
    render(<Popover />);
    const trigger = screen.getByRole("button", { name: "Invite" });
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByLabelText("Email address"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("closes when focus leaves it or on a press outside", () => {
    render(
      <>
        <Popover />
        <button type="button">Elsewhere</button>
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Invite" }));
    fireEvent.blur(screen.getByLabelText("Email address"), { relatedTarget: screen.getByRole("button", { name: "Elsewhere" }) });
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Invite" }));
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("can show just text", () => {
    render(<Popover showForm={false} startOpen />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(document.body).toHaveFocus();
  });

  it("stays open on a press outside when shown open on load", () => {
    render(<Popover startOpen />);
    fireEvent.pointerDown(document.body);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("steps into a shown-open popover on a click, instead of closing it", () => {
    render(<Popover startOpen />);
    fireEvent.click(screen.getByRole("button", { name: "Invite" }));
    expect(screen.getByLabelText("Email address")).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Invite" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
