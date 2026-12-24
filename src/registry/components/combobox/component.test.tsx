import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Combobox } from "./component";

const field = () => screen.getByRole("combobox", { name: "Assign to" });

describe("Combobox", () => {
  it("filters while typing and picks with the keyboard, keeping focus in the field", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Combobox name="person" onChange={onChange} />);
    await user.click(field());
    expect(screen.getAllByRole("option")).toHaveLength(6);
    await user.type(field(), "engin");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Diego FuentesEngineering", "Noah LindqvistEngineering"]);
    expect(screen.getByRole("status")).toHaveTextContent("2 options");
    await user.keyboard("{ArrowDown}");
    expect(field().getAttribute("aria-activedescendant")).toBe(screen.getAllByRole("option")[1].id);
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledExactlyOnceWith("Noah Lindqvist");
    expect(field()).toHaveValue("Noah Lindqvist");
    expect(field()).toHaveFocus();
    expect(field()).toHaveAttribute("aria-expanded", "false");
    expect(document.querySelector('input[name="person"]')).toHaveValue("Noah Lindqvist");
  });

  it("puts the choice back on Escape and when focus leaves", async () => {
    const user = userEvent.setup();
    render(<Combobox defaultValue="Hana Suzuki" />);
    await user.type(field(), "zzz");
    expect(screen.queryByRole("option")).toBeNull();
    expect(screen.getAllByText("Nobody by that name.").length).toBeGreaterThan(0);
    await user.keyboard("{Escape}");
    expect(field()).toHaveValue("Hana Suzuki");
    await user.clear(field());
    await user.tab();
    await user.tab();
    expect(field()).toHaveValue("Hana Suzuki");
  });

  it("ignores accents, and clears", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Combobox options={[{ label: "São Paulo", hint: "" }, { label: "Lima", hint: "" }]} onChange={onChange} />);
    await user.type(field(), "sao");
    await user.click(screen.getByRole("option", { name: "São Paulo" }));
    await user.click(screen.getByRole("button", { name: "Clear Assign to" }));
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(field()).toHaveValue("");
  });

  it("closes without letting Escape reach a dialog around it", () => {
    const outer = vi.fn();
    render(
      <div onKeyDown={outer}>
        <Combobox />
      </div>,
    );
    fireEvent.click(field());
    fireEvent.keyDown(field(), { key: "Escape" });
    expect(outer).not.toHaveBeenCalled();
  });
});
