import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { RadioCards } from "./component";

describe("RadioCards", () => {
  it("is a named group of real radios with descriptions", () => {
    render(<RadioCards />);
    expect(screen.getByRole("group", { name: "How should we deliver it?" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
    expect(screen.getAllByRole("radio")[0]).toBeChecked();
    expect(screen.getAllByRole("radio")[1]).toHaveAccessibleDescription("Tomorrow, if you order by 3 pm");
  });

  it("chooses from anywhere on the card and submits with a form", async () => {
    const onChange = vi.fn();
    render(
      <form data-testid="form">
        <RadioCards name="delivery" onChange={onChange} />
      </form>,
    );
    await userEvent.click(screen.getByText("Ready in two hours at your nearest store"));
    expect(onChange).toHaveBeenCalledWith("Pick up");
    expect(new FormData(screen.getByTestId<HTMLFormElement>("form")).get("delivery")).toBe("Pick up");
  });
});
