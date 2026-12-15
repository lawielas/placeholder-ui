import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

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

  it("can be dismissed with a labelled button", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(<Alert title="Bye" onDismiss={onDismiss} />);

    await user.click(screen.getByRole("button", { name: "Dismiss" }));

    expect(screen.queryByText("Bye")).not.toBeInTheDocument();
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("hides the dismiss button and icon when turned off", () => {
    const { container } = render(<Alert dismissible={false} showIcon={false} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(container.querySelector("svg")).toBeNull();
  });
});
