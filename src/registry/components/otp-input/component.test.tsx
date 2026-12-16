import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { OtpInput } from "./component";

const box = (n: number, of = 6) => screen.getByRole("textbox", { name: `Digit ${n} of ${of}` });

describe("OtpInput", () => {
  it("renders a labelled group of digit boxes", () => {
    render(<OtpInput label="Code" length={6} />);
    expect(screen.getByRole("group", { name: "Code" })).toBeInTheDocument();
    expect(screen.getAllByRole("textbox")).toHaveLength(6);
    expect(box(1)).toHaveAttribute("autocomplete", "one-time-code");
    expect(box(1)).toHaveAttribute("inputmode", "numeric");
  });

  it("moves forward as you type and calls onComplete", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(<OtpInput length={4} onComplete={onComplete} />);

    await user.click(box(1, 4));
    await user.keyboard("1234");

    expect(onComplete).toHaveBeenCalledWith("1234");
    expect(box(4, 4)).toHaveFocus();
    expect(screen.getByText("Code complete")).toBeInTheDocument();
  });

  it("ignores letters", async () => {
    const user = userEvent.setup();
    render(<OtpInput length={4} />);
    await user.click(box(1, 4));
    await user.keyboard("a");
    expect(box(1, 4)).toHaveValue("");
  });

  it("goes back with Backspace and moves with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<OtpInput length={4} />);
    await user.click(box(1, 4));
    await user.keyboard("12");
    expect(box(3, 4)).toHaveFocus();

    await user.keyboard("{Backspace}");
    expect(box(2, 4)).toHaveFocus();
    expect(box(2, 4)).toHaveValue("");

    await user.keyboard("{ArrowLeft}");
    expect(box(1, 4)).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(box(2, 4)).toHaveFocus();
  });

  it("fills every box from a pasted code", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<OtpInput length={6} onChange={onChange} />);

    await user.click(box(1));
    await user.paste("12-34 56");

    expect(screen.getAllByRole("textbox").map((input) => (input as HTMLInputElement).value)).toEqual(["1", "2", "3", "4", "5", "6"]);
    expect(onChange).toHaveBeenLastCalledWith("123456");
  });
});
