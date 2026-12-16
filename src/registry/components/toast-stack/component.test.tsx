import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ToastStack } from "./component";

afterEach(() => vi.useRealTimers());

describe("ToastStack", () => {
  it("shows a toast in a labelled, polite live region", async () => {
    const user = userEvent.setup();
    render(<ToastStack title="Saved" message="All good" />);

    await user.click(screen.getByRole("button", { name: "Show toast" }));

    const region = screen.getByRole("region", { name: "Notifications" });
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
  });

  it("stacks up to three toasts", async () => {
    const user = userEvent.setup();
    render(<ToastStack />);
    const trigger = screen.getByRole("button", { name: "Show toast" });
    for (let i = 0; i < 5; i++) await user.click(trigger);
    expect(screen.getAllByRole("status")).toHaveLength(3);
  });

  it("dismisses with its button", async () => {
    const user = userEvent.setup();
    render(<ToastStack />);
    await user.click(screen.getByRole("button", { name: "Show toast" }));
    await user.click(screen.getByRole("button", { name: "Dismiss notification" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("auto-dismisses after the duration, but not while hovered", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<ToastStack duration={3000} />);
    await user.click(screen.getByRole("button", { name: "Show toast" }));

    await user.hover(screen.getByRole("region", { name: "Notifications" }));
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole("status")).toBeInTheDocument();

    await user.unhover(screen.getByRole("region", { name: "Notifications" }));
    act(() => vi.advanceTimersByTime(3100));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
