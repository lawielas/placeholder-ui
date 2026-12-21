import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TagInput } from "./component";

const tags = () => screen.queryAllByRole("listitem").map((item) => item.textContent);

describe("TagInput", () => {
  it("starts with the initial tags", () => {
    render(<TagInput label="Skills" initialTags={["React", "Vue"]} />);
    expect(tags()).toEqual(["React", "Vue"]);
    expect(screen.getByLabelText("Skills")).toHaveAccessibleDescription(/Press Enter or comma/);
  });

  it("adds tags with Enter or comma and announces them", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TagInput label="Skills" initialTags={[]} onChange={onChange} />);

    await user.type(screen.getByLabelText("Skills"), "Svelte{Enter}Solid,");

    expect(tags()).toEqual(["Svelte", "Solid"]);
    expect(onChange).toHaveBeenLastCalledWith(["Svelte", "Solid"]);
    expect(screen.getByText("Solid added.")).toBeInTheDocument();
  });

  it("refuses duplicates, ignoring case", async () => {
    const user = userEvent.setup();
    render(<TagInput label="Skills" initialTags={["React"]} />);
    await user.type(screen.getByLabelText("Skills"), "react{Enter}");

    expect(tags()).toEqual(["React"]);
    expect(screen.getByText("react is already added.")).toBeInTheDocument();
  });

  it("removes with the chip button or Backspace on an empty field", async () => {
    const user = userEvent.setup();
    render(<TagInput label="Skills" initialTags={["A", "B", "C"]} />);

    await user.click(screen.getByRole("button", { name: "Remove B" }));
    expect(tags()).toEqual(["A", "C"]);
    expect(screen.getByLabelText("Skills")).toHaveFocus();

    await user.keyboard("{Backspace}");
    expect(tags()).toEqual(["A"]);
  });

  it("stops at the maximum", async () => {
    const user = userEvent.setup();
    render(<TagInput label="Skills" initialTags={["A"]} maxTags={1} />);
    await user.type(screen.getByLabelText("Skills"), "B{Enter}");

    expect(tags()).toEqual(["A"]);
    expect(screen.getByText("You can add up to 1 tags.")).toBeInTheDocument();
  });
});
