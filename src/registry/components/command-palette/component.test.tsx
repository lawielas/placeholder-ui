import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { CommandPalette } from "./component";

// jsdom's <dialog> support is partial; give it showModal/close.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});

const COMMANDS = [
  { group: "Pages", label: "Home" },
  { group: "Pages", label: "Pricing" },
  { group: "Settings", label: "Dark mode" },
  { group: "Commands", label: "Log out" },
];

function openPalette(props = {}) {
  render(<CommandPalette commands={COMMANDS} {...props} />);
  fireEvent.click(screen.getByRole("button", { name: /Search/ }));
  return screen.getByRole("combobox", { name: "Search commands" });
}

describe("CommandPalette", () => {
  it("opens a dialog with a combobox controlling a grouped listbox", () => {
    const input = openPalette();
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute("aria-controls", screen.getByRole("listbox", { hidden: true }).id);
    expect(screen.getByRole("group", { name: "Pages", hidden: true })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Commands", hidden: true })).toHaveTextContent("Log out");
  });

  it("filters as you type and announces the count", () => {
    const input = openPalette();
    fireEvent.change(input, { target: { value: "dark" } });
    expect(screen.getAllByRole("option", { hidden: true }).map((option) => option.textContent)).toEqual(["Dark mode"]);
    expect(screen.getByText("1 result")).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "zzz" } });
    expect(screen.getByText("No results found.")).toBeInTheDocument();
  });

  it("moves the highlight with arrows (aria-activedescendant) and runs it with Enter", () => {
    const onSelect = vi.fn();
    const input = openPalette({ onSelect });
    const options = () => screen.getAllByRole("option", { hidden: true });
    expect(input).toHaveAttribute("aria-activedescendant", options()[0].id);
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(options()[1]).toHaveAttribute("aria-selected", "true");
    expect(input).toHaveAttribute("aria-activedescendant", options()[1].id);
    fireEvent.keyDown(input, { key: "ArrowUp" });
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(options()[3]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("Log out", "Commands");
    expect(screen.getByText("Log out", { selector: "strong" })).toBeInTheDocument();
  });

  it("opens with Ctrl/Cmd+K", () => {
    render(<CommandPalette commands={COMMANDS} />);
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(screen.getByRole("combobox", { hidden: true })).toHaveFocus();
  });

  it("can turn the shortcut off", () => {
    const { container } = render(<CommandPalette commands={COMMANDS} shortcut={false} />);
    fireEvent.keyDown(document, { key: "k", metaKey: true });
    expect(container.querySelector("dialog")).not.toHaveAttribute("open");
    expect(screen.getByRole("button", { name: /Search/ }).querySelector("kbd")).toBeNull();
  });
});
