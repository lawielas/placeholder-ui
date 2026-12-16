import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { AnimatedCheckbox } from "./component";

describe("AnimatedCheckbox", () => {
  it("is a native, labelled and described checkbox", () => {
    render(<AnimatedCheckbox label="Accept terms" description="Required to continue." defaultChecked={false} />);
    const checkbox = screen.getByRole("checkbox", { name: "Accept terms" });

    expect(checkbox).not.toBeChecked();
    expect(checkbox).toHaveAccessibleDescription("Required to continue.");
  });

  it("toggles by clicking the box or the label", async () => {
    const user = userEvent.setup();
    render(<AnimatedCheckbox label="Accept terms" defaultChecked={false} />);
    const checkbox = screen.getByRole("checkbox");

    await user.click(screen.getByText("Accept terms"));
    expect(checkbox).toBeChecked();

    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it("toggles with Space and passes native props", async () => {
    const user = userEvent.setup();
    render(<AnimatedCheckbox label="News" defaultChecked={false} name="news" required />);
    const checkbox = screen.getByRole("checkbox");

    checkbox.focus();
    await user.keyboard(" ");
    expect(checkbox).toBeChecked();
    expect(checkbox).toHaveAttribute("name", "news");
    expect(checkbox).toBeRequired();
  });
});
