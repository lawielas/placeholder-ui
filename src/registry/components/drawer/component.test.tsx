import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { Drawer } from "./component";

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

describe("Drawer", () => {
  it("opens as a named dialog with focus on Close", () => {
    render(<Drawer />);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("dialog", { name: "Your workspace" })).toHaveAttribute("open");
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    expect(screen.getByRole("navigation", { name: "Your workspace" })).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(5);
  });

  it("closes from the footer, returns focus and calls back", () => {
    const onPrimary = vi.fn();
    render(<Drawer onPrimary={onPrimary} />);
    const trigger = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "New project" }));
    expect(onPrimary).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("shows a drag handle only for a draggable bottom sheet", () => {
    const { container, rerender } = render(<Drawer side="bottom" />);
    expect(container.querySelector(".cursor-grab")).not.toBeNull();
    rerender(<Drawer side="right" />);
    expect(container.querySelector(".cursor-grab")).toBeNull();
    rerender(<Drawer side="bottom" draggable={false} />);
    expect(container.querySelector(".cursor-grab")).toBeNull();
  });

  it("is dismissed by a long enough drag down", () => {
    const { container } = render(<Drawer side="bottom" />);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const handle = container.querySelector<HTMLElement>(".cursor-grab")!;
    handle.setPointerCapture = () => {};
    fireEvent.pointerDown(handle, { clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientY: 130, pointerId: 1 });
    fireEvent.pointerUp(handle, { clientY: 130, pointerId: 1 });
    expect(screen.getByRole("dialog")).toHaveAttribute("open");
    fireEvent.pointerDown(handle, { clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientY: 400, pointerId: 1 });
    fireEvent.pointerUp(handle, { clientY: 400, pointerId: 1 });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("shows your children in place of the links", () => {
    render(<Drawer>{<p>Custom body</p>}</Drawer>);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByText("Custom body")).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });



});
