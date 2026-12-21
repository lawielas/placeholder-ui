import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Accordion } from "./component";

const ITEMS = [
  { title: "One", content: "First answer" },
  { title: "Two", content: "Second answer" },
  { title: "Three", content: "Third answer" },
];

describe("Accordion", () => {
  it("uses buttons in headings that control labelled regions", () => {
    render(<Accordion items={ITEMS} defaultOpen={1} headingLevel="h3" />);
    const one = screen.getByRole("button", { name: "One" });
    expect(one.closest("h3")).not.toBeNull();
    expect(one).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: "One" })).toHaveTextContent("First answer");
    expect(screen.getByRole("button", { name: "Two" })).toHaveAttribute("aria-expanded", "false");
  });

  it("makes collapsed panels inert", () => {
    const { container } = render(<Accordion items={ITEMS} defaultOpen={1} />);
    const panels = container.querySelectorAll("[data-state]");
    expect(panels[0]).not.toHaveAttribute("inert");
    expect(panels[1]).toHaveAttribute("inert");
  });

  it("opens one at a time by default, several when allowed", () => {
    const { rerender } = render(<Accordion items={ITEMS} defaultOpen={1} />);
    fireEvent.click(screen.getByRole("button", { name: "Two" }));
    expect(screen.getByRole("button", { name: "One" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: "Two" })).toHaveAttribute("aria-expanded", "true");

    rerender(<Accordion key="multi" items={ITEMS} defaultOpen={1} allowMultiple />);
    fireEvent.click(screen.getByRole("button", { name: "Two" }));
    expect(screen.getByRole("button", { name: "One" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Two" })).toHaveAttribute("aria-expanded", "true");
  });

  it("closes an open section when clicked again", () => {
    render(<Accordion items={ITEMS} defaultOpen={1} />);
    fireEvent.click(screen.getByRole("button", { name: "One" }));
    expect(screen.getByRole("button", { name: "One" })).toHaveAttribute("aria-expanded", "false");
  });

  it("moves between headers with arrow keys, Home and End", () => {
    render(<Accordion items={ITEMS} />);
    const [one, two, three] = screen.getAllByRole("button");
    one.focus();
    fireEvent.keyDown(one, { key: "ArrowDown" });
    expect(two).toHaveFocus();
    fireEvent.keyDown(two, { key: "End" });
    expect(three).toHaveFocus();
    fireEvent.keyDown(three, { key: "ArrowDown" });
    expect(one).toHaveFocus();
    fireEvent.keyDown(one, { key: "ArrowUp" });
    expect(three).toHaveFocus();
    fireEvent.keyDown(three, { key: "Home" });
    expect(one).toHaveFocus();
  });
});
