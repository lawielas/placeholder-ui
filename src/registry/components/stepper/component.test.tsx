import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Stepper } from "./component";

describe("Stepper", () => {
  it("marks completed and current steps for screen readers", () => {
    render(<Stepper steps={["One", "Two", "Three"]} currentStep={1} />);
    const list = screen.getByRole("list", { name: "Progress" });
    const items = within(list).getAllByRole("listitem");

    expect(items[0]).toHaveTextContent("One (completed)");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[1]).toHaveTextContent("Two (current step)");
    expect(items[2]).not.toHaveAttribute("aria-current");
  });

  it("moves with Back and Next, and stops at the ends", async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn();
    render(<Stepper steps={["A", "B", "C"]} currentStep={0} onStepChange={onStepChange} />);

    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onStepChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByRole("button", { name: "Finish" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Finish" }));
    expect(screen.getAllByRole("listitem")[2]).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("button", { name: "Finish" })).toBeDisabled();
  });

  it("can hide the controls", () => {
    render(<Stepper showControls={false} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
