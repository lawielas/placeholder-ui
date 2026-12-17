import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FlipCard } from "./component";

const faces = (container: HTMLElement) => container.querySelectorAll("section");

describe("FlipCard", () => {
  it("shows the front; the back is inert", () => {
    const { container } = render(<FlipCard />);
    const [front, back] = faces(container);
    expect(front).not.toHaveAttribute("inert");
    expect(back).toHaveAttribute("inert");
    expect(screen.getByRole("button", { name: "See what's included" })).toBeInTheDocument();
  });

  it("flips with the button and moves focus to the back", () => {
    vi.useFakeTimers();
    const { container } = render(<FlipCard />);
    fireEvent.click(screen.getByRole("button", { name: "See what's included" }));
    const [front, back] = faces(container);
    expect(front).toHaveAttribute("inert");
    expect(back).not.toHaveAttribute("inert");
    act(() => vi.advanceTimersToNextFrame());
    expect(screen.getByRole("button", { name: "Back to price" })).toHaveFocus();

    fireEvent.click(screen.getByRole("button", { name: "Back to price" }));
    act(() => vi.advanceTimersToNextFrame());
    expect(screen.getByRole("button", { name: "See what's included" })).toHaveFocus();
    vi.useRealTimers();
  });

  it("can flip on hover with a mouse", () => {
    const { container } = render(<FlipCard trigger="hover" />);
    fireEvent.pointerEnter(container.firstElementChild!, { pointerType: "mouse" });
    expect(faces(container)[1]).not.toHaveAttribute("inert");
    fireEvent.pointerLeave(container.firstElementChild!, { pointerType: "mouse" });
    expect(faces(container)[0]).not.toHaveAttribute("inert");
  });

  it("names each face by its title", () => {
    render(<FlipCard frontTitle="Front" backTitle="Back side" />);
    expect(screen.getByRole("region", { name: "Front" })).toBeInTheDocument();
  });
});
