import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { Dialog } from "./component";

// jsdom's <dialog> support is partial; give it showModal/close.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

describe("Dialog", () => {
  it("opens, is named by its title and described by its text", () => {
    render(<Dialog />);
    fireEvent.click(screen.getByRole("button", { name: "Delete project" }));
    const dialog = screen.getByRole("dialog", { name: "Delete this project?" });
    expect(dialog).toHaveAttribute("open");
    expect(dialog).toHaveAccessibleDescription(/can't undo this/);
  });

  it("puts focus on Cancel first for a destructive action", () => {
    render(<Dialog />);
    fireEvent.click(screen.getByRole("button", { name: "Delete project" }));
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  });

  it("puts focus on confirm for a default action", () => {
    render(<Dialog tone="default" triggerLabel="Publish" confirmLabel="Publish now" />);
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    expect(screen.getByRole("button", { name: "Publish now" })).toHaveFocus();
  });

  it("confirms, closes, returns focus and unlocks the page", () => {
    const onConfirm = vi.fn();
    render(<Dialog onConfirm={onConfirm} />);
    const trigger = screen.getByRole("button", { name: "Delete project" });
    fireEvent.click(trigger);
    expect(document.documentElement.style.overflow).toBe("hidden");
    const dialog = screen.getByRole("dialog");
    fireEvent.click(screen.getAllByRole("button", { name: "Delete project" })[1]!);
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(dialog).not.toHaveAttribute("open");
    expect(trigger).toHaveFocus();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("closes on a backdrop click only when allowed", () => {
    const { rerender } = render(<Dialog />);
    fireEvent.click(screen.getByRole("button", { name: "Delete project" }));
    fireEvent.click(screen.getByRole("dialog"));
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(<Dialog closeOnBackdrop={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Delete project" }));
    fireEvent.click(screen.getByRole("dialog"));
    expect(screen.getByRole("dialog")).toHaveAttribute("open");
  });

  it("wraps Tab from the last button to the first", () => {
    render(<Dialog />);
    fireEvent.click(screen.getByRole("button", { name: "Delete project" }));
    const buttons = screen.getByRole("dialog").querySelectorAll("button");
    buttons[buttons.length - 1]!.focus();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Tab" });
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
  });

  it("hides the optional parts", () => {
    render(<Dialog showClose={false} cancelLabel="" showIcon={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Delete project" }));
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
  });



});
