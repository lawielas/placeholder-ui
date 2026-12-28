import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ProfileCard } from "./component";

describe("ProfileCard", () => {
  it("follows and unfollows, in words", () => {
    const onFollow = vi.fn();
    render(<ProfileCard name="Ada Lovelace" onFollow={onFollow} />);
    fireEvent.click(screen.getByRole("button", { name: /^Follow/ }));
    expect(screen.getByRole("button", { name: /^Following/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button"));
    expect(onFollow.mock.calls).toEqual([[true], [false]]);
  });

  it("shows initials until there's a photo", () => {
    const { container, rerender } = render(<ProfileCard name="Ada Lovelace" />);
    expect(screen.getByText("AL")).toBeInTheDocument();
    rerender(<ProfileCard name="Ada Lovelace" photo="/ada.jpg" />);
    expect(container.querySelector("img")).toHaveAttribute("src", "/ada.jpg");
    expect(screen.queryByText("AL")).toBeNull();
  });
});
