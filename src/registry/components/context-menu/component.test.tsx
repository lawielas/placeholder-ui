import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ContextMenu } from "./component";

describe("ContextMenu", () => {
  it("labels the area and describes how to open the menu", () => {
    render(<ContextMenu />);
    const area = screen.getByRole("group", { name: "Right-click here" });
    expect(area).toHaveAccessibleDescription(/Shift\+F10/);
    expect(area).toHaveAttribute("tabindex", "0");
  });

  it("opens on right-click with focus on the first item", () => {
    render(<ContextMenu />);
    fireEvent.contextMenu(screen.getByRole("group"), { clientX: 20, clientY: 20 });
    expect(screen.getByRole("menu", { name: "Actions" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /Back/ })).toHaveFocus();
  });

  it("opens with Shift+F10 and the Menu key, and Escape returns focus", () => {
    render(<ContextMenu />);
    const area = screen.getByRole("group");
    area.focus();
    fireEvent.keyDown(area, { key: "F10", shiftKey: true });
    expect(screen.getByRole("menu")).toBeInTheDocument();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(area).toHaveFocus();
    fireEvent.keyDown(area, { key: "ContextMenu" });
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("opens on a long-press, but not when the finger moves", () => {
    vi.useFakeTimers();
    render(<ContextMenu />);
    const area = screen.getByRole("group");
    fireEvent.pointerDown(area, { pointerType: "touch", clientX: 50, clientY: 50 });
    fireEvent.pointerMove(area, { pointerType: "touch", clientX: 50, clientY: 90 });
    act(() => vi.advanceTimersByTime(600));
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.pointerDown(area, { pointerType: "touch", clientX: 50, clientY: 50 });
    act(() => vi.advanceTimersByTime(600));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    vi.useRealTimers();
  });

  it("reports picks and closes", () => {
    const onSelect = vi.fn();
    render(<ContextMenu onSelect={onSelect} />);
    fireEvent.contextMenu(screen.getByRole("group"), { clientX: 20, clientY: 20 });
    fireEvent.click(screen.getByRole("menuitem", { name: /Reload/ }));
    expect(onSelect).toHaveBeenCalledWith("Reload", undefined);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("hides icons when asked", () => {
    const { container } = render(<ContextMenu showIcons={false} />);
    fireEvent.contextMenu(screen.getByRole("group"), { clientX: 20, clientY: 20 });
    // Only the checkmark and the submenu chevron remain.
    expect(container.querySelectorAll('[role="menu"] svg')).toHaveLength(2);
  });

  it("can show open on load, staying put until used", () => {
    render(<ContextMenu startOpen />);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(document.body).toHaveFocus();
    fireEvent.pointerDown(document.body);
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });
});
