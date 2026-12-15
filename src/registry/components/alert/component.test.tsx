import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Alert } from "./component";

describe("Alert", () => {
  it("announces info and success politely", () => {
    render(<Alert variant="success" title="Saved" />);
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
  });

  it("interrupts for warnings and errors", () => {
    render(<Alert variant="error" title="Failed" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Failed");
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("can be dismissed with a labelled button", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(<Alert title="Bye" onDismiss={onDismiss} reappearAfter={0} />);

    await user.click(screen.getByRole("button", { name: "Dismiss" }));

    expect(screen.queryByText("Bye")).not.toBeInTheDocument();
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("hides the dismiss button and icon when turned off", () => {
    const { container } = render(<Alert dismissible={false} showIcon={false} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(container.querySelector("svg")).toBeNull();
  });

  it("reappears after the configured delay", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<Alert title="Back soon" reappearAfter={3} />);

    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("Back soon")).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(2900));
    expect(screen.queryByText("Back soon")).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(200));
    expect(screen.getByText("Back soon")).toBeInTheDocument();
  });

  it("stays closed when reappearAfter is 0", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<Alert title="Gone" reappearAfter={0} />);

    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    act(() => vi.advanceTimersByTime(60_000));

    expect(screen.queryByText("Gone")).not.toBeInTheDocument();
  });
});
