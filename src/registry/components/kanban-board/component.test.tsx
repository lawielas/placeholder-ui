import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { KanbanBoard } from "./component";

const columns = [
  { title: "To do", color: "#000000", cards: ["A", "B", "C"] },
  { title: "Done", color: "#000000", cards: ["D"] },
];
const cards = (index: number) =>
  within(screen.getAllByRole("list")[index])
    .queryAllByRole("listitem")
    .map((item) => item.textContent);

describe("KanbanBoard", () => {
  it("moves a card with its button, says so, and keeps focus on it", () => {
    const onChange = vi.fn();
    render(<KanbanBoard columns={columns} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Move A to Done" }));
    expect(cards(1)).toEqual(["A", "D"]);
    expect(screen.getByRole("status")).toHaveTextContent("A: Done, 1 of 2");
    expect(screen.getByRole("button", { name: "A is in the last column" })).toHaveFocus();
    expect(onChange.mock.lastCall![0][1].cards).toEqual(["A", "D"]);
  });

  it("reorders with Up and Down", () => {
    render(<KanbanBoard columns={columns} />);
    const button = () => screen.getByRole("button", { name: "Move A to Done" });
    fireEvent.keyDown(button(), { key: "ArrowDown" });
    expect(cards(0)).toEqual(["B", "A", "C"]);
    fireEvent.keyDown(button(), { key: "ArrowDown" });
    fireEvent.keyDown(button(), { key: "ArrowDown" });
    expect(cards(0)).toEqual(["B", "C", "A"]);
    fireEvent.keyDown(button(), { key: "ArrowUp" });
    expect(cards(0)).toEqual(["B", "A", "C"]);
    expect(button()).toHaveFocus();
  });

  it("drops a dragged card where it's held", () => {
    render(<KanbanBoard columns={columns} />);
    const item = (title: string) => screen.getByText(title).closest("li")!;
    const dataTransfer = { setData: vi.fn() };
    fireEvent.dragStart(item("D"), { dataTransfer });
    fireEvent.dragOver(item("B"), { dataTransfer });
    fireEvent.drop(item("B"), { dataTransfer });
    expect(cards(0)).toEqual(["A", "D", "B", "C"]);
    expect(cards(1)).toEqual([]);
  });

  it("adds cards", () => {
    render(<KanbanBoard columns={columns} />);
    fireEvent.click(screen.getByRole("button", { name: "Add a card to Done" }));
    const field = screen.getByRole("textbox", { name: "New card in Done" });
    expect(field).toHaveFocus();
    fireEvent.change(field, { target: { value: " E " } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(cards(1)).toEqual(["D", "E"]);
    expect(field).toHaveValue("");
  });
});
