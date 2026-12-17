import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NotificationBell } from "./component";

describe("NotificationBell", () => {
  it("names the button with the unread count", () => {
    const { rerender } = render(<NotificationBell count={3} />);
    expect(screen.getByRole("button", { name: "Notifications, 3 unread" })).toBeInTheDocument();
    rerender(<NotificationBell count={0} />);
    expect(screen.getByRole("button", { name: "Notifications, no unread" })).toBeInTheDocument();
  });

  it("caps the badge but not the name", () => {
    render(<NotificationBell count={150} maxCount={99} />);
    expect(screen.getByText("99+")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Notifications, 150 unread" })).toBeInTheDocument();
  });

  it("announces new notifications, not decreases", () => {
    const { container, rerender } = render(<NotificationBell count={1} />);
    const live = container.querySelector("[aria-live]")!;
    expect(live).toBeEmptyDOMElement();
    rerender(<NotificationBell count={3} />);
    expect(live).toHaveTextContent("2 new notifications");
    rerender(<NotificationBell count={0} />);
    expect(live).toBeEmptyDOMElement();
  });

  it("hides the badge at zero", () => {
    render(<NotificationBell count={0} />);
    expect(screen.queryByText("0")).not.toBeInTheDocument();
  });
});
