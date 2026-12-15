import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { LoadingButton } from "./component";

describe("LoadingButton", () => {
  it("is a normal button when idle", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<LoadingButton label="Save" onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Save" });

    await user.click(button);

    expect(onClick).toHaveBeenCalledOnce();
    expect(button).not.toHaveAttribute("aria-busy");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("ignores clicks and announces progress while loading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<LoadingButton loading label="Save" loadingLabel="Saving…" onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Saving…" });

    await user.click(button);

    expect(onClick).not.toHaveBeenCalled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Saving…");
  });

  it("stays focusable while loading so keyboard focus is not lost", async () => {
    const user = userEvent.setup();
    render(<LoadingButton loading />);

    await user.tab();

    expect(screen.getByRole("button")).toHaveFocus();
    expect(screen.getByRole("button")).not.toBeDisabled();
  });

  it("keeps the label in place when the spinner replaces it", () => {
    render(<LoadingButton loading spinnerPosition="replace" label="Pay now" />);
    const label = screen.getByText("Pay now");

    expect(label).toHaveClass("invisible");
  });

  it("places the spinner before or after the text", () => {
    const { container, rerender } = render(<LoadingButton loading spinnerPosition="start" />);
    expect(container.querySelector("button")!.firstElementChild!.tagName).toBe("svg");

    rerender(<LoadingButton loading spinnerPosition="end" />);
    expect(container.querySelector("button")!.lastElementChild!.tagName).toBe("svg");
  });
});
