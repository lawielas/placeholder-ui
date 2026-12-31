import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { MultiSelect } from "./component";

const setup = (props = {}) => {
  const onChange = vi.fn();
  const view = render(
    <MultiSelect label="Topics" options={["Color", "Forms", "Résumé"]} chosen={["Color"]} limit={2} onChange={onChange} {...props} />,
  );
  return { onChange, field: screen.getByRole("combobox", { name: /^Topics/ }), ...view };
};
const tags = () =>
  within(screen.getByRole("list", { name: "Chosen Topics" }))
    .getAllByRole("listitem")
    .map((item) => item.textContent);

describe("MultiSelect", () => {
  it("adds by keyboard, stays open and announces it", () => {
    const { field, onChange } = setup();
    fireEvent.change(field, { target: { value: "resume" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(tags()).toEqual(["Color", "Résumé"]);
    expect(field).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Résumé added, 2 chosen");
    expect(onChange).toHaveBeenCalledWith(["Color", "Résumé"]);
  });

  it("stops at the limit, and says so", () => {
    const { field, onChange } = setup({ limit: 1 });
    fireEvent.click(field);
    fireEvent.click(screen.getByRole("option", { name: "Forms" }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("You can choose up to 1.");
  });

  it("removes with Backspace or the tag's button", () => {
    const { field } = setup({ chosen: ["Color", "Forms"] });
    fireEvent.keyDown(field, { key: "Backspace" });
    expect(tags()).toEqual(["Color"]);
    fireEvent.click(screen.getByRole("button", { name: "Remove Color" }));
    expect(screen.queryByRole("list", { name: "Chosen Topics" })).toBeNull();
    expect(field).toHaveFocus();
  });

  it("submits every choice with a form", () => {
    const { container } = setup({ chosen: ["Color", "Forms"], name: "topic" });
    expect([...container.querySelectorAll<HTMLInputElement>("[name=topic]")].map((input) => input.value)).toEqual(["Color", "Forms"]);
  });
});
