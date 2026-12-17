import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SearchExpand } from "./component";

describe("SearchExpand", () => {
  it("starts as a search landmark with one button; the field is inert", () => {
    const { container } = render(<SearchExpand />);
    expect(screen.getByRole("search")).toBeInTheDocument();
    const button = screen.getByRole("button", { name: "Search" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(container.querySelector("input")).toHaveAttribute("inert");
  });

  it("expands and focuses the field when the button is pressed", () => {
    render(<SearchExpand expandedWidth={300} size={44} />);
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    const input = screen.getByRole("searchbox", { name: "Search" });
    expect(input).not.toHaveAttribute("inert");
    expect(input).toHaveFocus();
    expect(screen.getByRole("search")).toHaveStyle({ width: "300px" });
  });

  it("expands on mouse hover and collapses when the mouse leaves an empty field", () => {
    render(<SearchExpand />);
    const form = screen.getByRole("search");
    fireEvent.pointerEnter(form, { pointerType: "mouse" });
    expect(screen.getByRole("searchbox")).not.toHaveAttribute("inert");
    fireEvent.pointerLeave(form, { pointerType: "mouse" });
    expect(screen.getByRole("button", { name: "Search" })).toBeInTheDocument();
  });

  it("only expands on click when set to click", () => {
    const { container } = render(<SearchExpand expandOn="click" />);
    fireEvent.pointerEnter(screen.getByRole("search"), { pointerType: "mouse" });
    expect(container.querySelector("input")).toHaveAttribute("inert");
  });

  it("submits the query", () => {
    const onSearch = vi.fn();
    render(<SearchExpand onSearch={onSearch} />);
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: " tabs " } });
    fireEvent.submit(screen.getByRole("search"));
    expect(onSearch).toHaveBeenCalledWith("tabs");
  });

  it("Escape clears, then closes and returns focus to the button", () => {
    render(<SearchExpand />);
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    const input = screen.getByRole("searchbox");
    fireEvent.change(input, { target: { value: "card" } });
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveValue("");
    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.getByRole("button", { name: "Search" })).toHaveFocus();
  });

  it("has a clear button while there's text", () => {
    render(<SearchExpand />);
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "x" } });
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(screen.getByRole("searchbox")).toHaveFocus();
  });
});
