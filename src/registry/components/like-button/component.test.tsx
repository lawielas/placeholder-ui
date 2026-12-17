import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LikeButton } from "./component";

describe("LikeButton", () => {
  it("is a toggle button named with its count", () => {
    render(<LikeButton count={128} />);
    const button = screen.getByRole("button", { name: "Like, 128" });
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("toggles and updates the count", () => {
    const onLikeChange = vi.fn();
    render(<LikeButton count={1999} onLikeChange={onLikeChange} />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button", { name: "Like, 2,000" })).toHaveAttribute("aria-pressed", "true");
    expect(onLikeChange).toHaveBeenLastCalledWith(true, 2000);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button", { name: "Like, 1,999" })).toHaveAttribute("aria-pressed", "false");
  });

  it("can start liked", () => {
    render(<LikeButton count={10} defaultLiked />);
    expect(screen.getByRole("button", { name: "Like, 10" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button", { name: "Like, 9" })).toBeInTheDocument();
  });

  it("shows the label instead of the count when asked", () => {
    render(<LikeButton showCount={false} label="Favorite" />);
    expect(screen.getByRole("button", { name: "Favorite" })).toBeInTheDocument();
  });
});
