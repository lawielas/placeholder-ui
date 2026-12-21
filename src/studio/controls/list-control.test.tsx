import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ListControl, type ListIssue } from "./list-control";

const tick = () =>
  act(
    () => new Promise((resolve) => requestAnimationFrame(() => resolve(null))),
  );

function setup(props: Partial<Parameters<typeof ListControl>[0]> = {}) {
  const onCommit = vi.fn();
  const issues = (value: unknown[]): ListIssue[] =>
    value.flatMap((row, index) =>
      row === ""
        ? [{ row: index, field: null, message: "This can't be empty." }]
        : [],
    );
  render(
    <>
      <span id="tabs">Tabs</span>
      <ListControl
        id="tabs"
        label="Tabs"
        itemLabel="Tab"
        min={2}
        max={4}
        newItem="New tab"
        value={["One", "Two"]}
        allValues={{}}
        issues={issues}
        onCommit={onCommit}
        {...props}
      />
    </>,
  );
  return { onCommit, user: userEvent.setup() };
}

describe("ListControl", () => {
  it("labels each row and adds one, focusing it and announcing it", async () => {
    const { onCommit, user } = setup();
    expect(screen.getByRole("list", { name: "Tabs" })).toBeInTheDocument();
    expect(screen.getByLabelText("Tab 1")).toHaveValue("One");
    await user.click(screen.getByRole("button", { name: "Add tab" }));
    await tick();
    expect(onCommit).toHaveBeenLastCalledWith(["One", "Two", "New tab"]);
    expect(screen.getByLabelText("Tab 3")).toHaveFocus();
    expect(screen.getByText("Tab 3 added.")).toBeInTheDocument();
  });

  it("stops at the bounds: no removing below min, no adding past max", async () => {
    const { user } = setup({ value: ["A", "B", "C", "D"] });
    expect(
      screen.getByRole("button", { name: "Tabs: 4 is the most" }),
    ).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Remove Tab 1" }));
    await user.click(screen.getByRole("button", { name: "Remove Tab 1" }));
    expect(screen.getByRole("button", { name: "Remove Tab 1" })).toBeDisabled();
  });

  it("moves rows and keeps focus on the moved row's button", async () => {
    const { onCommit, user } = setup({ value: ["One", "Two", "Three"] });
    expect(
      screen.getByRole("button", { name: "Move Tab 1 up" }),
    ).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Move Tab 1 down" }));
    await tick();
    expect(onCommit).toHaveBeenLastCalledWith(["Two", "One", "Three"]);
    expect(
      screen.getByRole("button", { name: "Move Tab 2 down" }),
    ).toHaveFocus();
  });

  it("keeps an invalid draft local and shows the error on its row", async () => {
    const { onCommit, user } = setup();
    await user.clear(screen.getByLabelText("Tab 2"));
    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Tab 2")).toHaveAccessibleDescription(
      "This can't be empty.",
    );
  });

  it("edits rows of fields, each labelled with its row", async () => {
    const onCommit = vi.fn();
    render(
      <ListControl
        id="faq"
        label="Questions"
        itemLabel="Question"
        min={1}
        max={3}
        fields={[
          { key: "question", label: "Question", type: "text" },
          { key: "answer", label: "Answer", type: "textarea" },
        ]}
        newItem={{ question: "Q", answer: "A" }}
        value={[{ question: "Why?", answer: "Because." }]}
        allValues={{}}
        issues={() => []}
        onCommit={onCommit}
      />,
    );
    const row = screen.getByRole("group", { name: "Question 1" });
    const answer = within(row).getByLabelText("Question 1, Answer");
    await userEvent.setup().type(answer, "!");
    expect(onCommit).toHaveBeenLastCalledWith([
      { question: "Why?", answer: "Because.!" },
    ]);
  });
});
