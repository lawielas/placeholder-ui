import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SkeletonLoader } from "./component";

describe("SkeletonLoader", () => {
  it("is a busy status region with a label", () => {
    render(<SkeletonLoader label="Loading profile" />);

    const status = screen.getByRole("status", { name: "Loading profile" });
    expect(status).toHaveAttribute("aria-busy", "true");
  });

  it("renders the requested number of lines plus a title bar", () => {
    const { container } = render(<SkeletonLoader lines={5} showAvatar={false} />);
    const column = container.querySelector(".flex-col") as HTMLElement;
    expect(column.children).toHaveLength(6);
  });

  it("only pulses when animation is on", () => {
    const { container, rerender } = render(<SkeletonLoader animate />);
    expect(container.querySelector(".animate-pulse")).not.toBeNull();

    rerender(<SkeletonLoader animate={false} />);
    expect(container.querySelector(".animate-pulse")).toBeNull();
  });
});
