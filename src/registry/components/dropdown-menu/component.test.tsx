import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DropdownMenu } from "./component";

const key = (k: string, extra = {}) => fireEvent.keyDown(document.activeElement!, { key: k, ...extra });

describe("DropdownMenu", () => {
  it("opens on Enter with focus on the first item, named by its button", () => {
    render(<DropdownMenu />);
    const trigger = screen.getByRole("button", { name: "Options" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    trigger.focus();
    key("Enter");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu", { name: "Options" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /Rename/ })).toHaveFocus();
  });

  it("opens on ArrowUp at the last item and wraps around", () => {
    render(<DropdownMenu />);
    screen.getByRole("button", { name: "Options" }).focus();
    key("ArrowUp");
    expect(screen.getByRole("menuitem", { name: /Delete/ })).toHaveFocus();
    key("ArrowDown");
    expect(screen.getByRole("menuitem", { name: /Rename/ })).toHaveFocus();
    key("End");
    expect(screen.getByRole("menuitem", { name: /Delete/ })).toHaveFocus();
    key("Home");
    expect(screen.getByRole("menuitem", { name: /Rename/ })).toHaveFocus();
  });

  it("jumps to an item by typing", () => {
    render(<DropdownMenu />);
    screen.getByRole("button", { name: "Options" }).focus();
    key("Enter");
    key("n");
    expect(screen.getByRole("menuitemcheckbox", { name: /Notifications/ })).toHaveFocus();
  });

  it("toggles checkbox items and keeps the menu open", () => {
    const onSelect = vi.fn();
    render(<DropdownMenu onSelect={onSelect} />);
    screen.getByRole("button", { name: "Options" }).focus();
    key("Enter");
    const item = screen.getByRole("menuitemcheckbox", { name: /Notifications/ });
    expect(item).toHaveAttribute("aria-checked", "false");
    fireEvent.click(item);
    expect(item).toHaveAttribute("aria-checked", "true");
    expect(onSelect).toHaveBeenCalledWith("Notifications", true);
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("opens a submenu with ArrowRight and closes it with ArrowLeft", () => {
    render(<DropdownMenu />);
    screen.getByRole("button", { name: "Options" }).focus();
    key("Enter");
    const move = screen.getByRole("menuitem", { name: /Move to/ });
    move.focus();
    key("ArrowRight");
    expect(move).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menuitem", { name: "Design" })).toHaveFocus();
    key("ArrowLeft");
    expect(screen.queryByRole("menuitem", { name: "Design" })).toBeNull();
    expect(move).toHaveFocus();
  });

  it("picks a submenu item, closes everything and refocuses the button", () => {
    const onSelect = vi.fn();
    render(<DropdownMenu onSelect={onSelect} />);
    const trigger = screen.getByRole("button", { name: "Options" });
    trigger.focus();
    key("Enter");
    screen.getByRole("menuitem", { name: /Move to/ }).focus();
    key("ArrowRight");
    key("Enter");
    expect(onSelect).toHaveBeenCalledWith("Design", undefined);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("closes on Escape with focus back on the button", () => {
    render(<DropdownMenu />);
    const trigger = screen.getByRole("button", { name: "Options" });
    trigger.focus();
    key("Enter");
    key("Escape");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("closes on a press outside", () => {
    render(<DropdownMenu />);
    fireEvent.click(screen.getByRole("button", { name: "Options" }));
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("shows open on load without taking focus", () => {
    render(<DropdownMenu startOpen />);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(document.body).toHaveFocus();
  });

  it("draws separators and headings outside the item list", () => {
    render(<DropdownMenu />);
    fireEvent.click(screen.getByRole("button", { name: "Options" }));
    expect(screen.getAllByRole("separator")).toHaveLength(2);
    expect(screen.getAllByRole("menuitem")).toHaveLength(4);
  });

  it("stays open on a press outside when shown open on load, but Escape closes it", () => {
    render(<DropdownMenu startOpen />);
    fireEvent.pointerDown(document.body);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(screen.getByRole("menu")).toBeInTheDocument(); // focus isn't in it yet
    screen.getByRole("menuitem", { name: /Rename/ }).focus();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("steps into a shown-open menu on a click, instead of closing it", () => {
    render(<DropdownMenu startOpen />);
    fireEvent.click(screen.getByRole("button", { name: "Options" }));
    expect(screen.getByRole("menuitem", { name: /Rename/ })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Options" }));
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
