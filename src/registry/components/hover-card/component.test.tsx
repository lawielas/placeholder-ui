import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HoverCard } from "./component";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("HoverCard", () => {
  it("describes the link with the card's text, even while hidden", () => {
    render(<HoverCard />);
    const link = screen.getByRole("link", { name: "@amara" });
    expect(link).toHaveAccessibleDescription(/Design engineer/);
    expect(screen.getByRole("tooltip", { hidden: true })).not.toBeVisible();
  });

  it("opens on focus after the delay and closes on blur", () => {
    render(<HoverCard openDelay={400} />);
    const link = screen.getByRole("link", { name: "@amara" });
    fireEvent.focus(link);
    act(() => vi.advanceTimersByTime(300));
    expect(screen.getByRole("tooltip", { hidden: true })).not.toBeVisible();
    act(() => vi.advanceTimersByTime(150));
    expect(screen.getByRole("tooltip")).toBeVisible();
    fireEvent.blur(link);
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole("tooltip", { hidden: true })).not.toBeVisible();
  });

  it("hides on Escape", () => {
    render(<HoverCard startOpen />);
    expect(screen.getByRole("tooltip")).toBeVisible();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByRole("tooltip", { hidden: true })).not.toBeVisible();
  });

  it("shows initials, the handle and the counts", () => {
    render(<HoverCard startOpen name="Ada Lovelace King" handle="ada" followers="" />);
    const card = screen.getByRole("tooltip");
    expect(card).toHaveTextContent("AL");
    expect(card).toHaveTextContent("@ada");
    expect(card).toHaveTextContent("following");
    expect(card).not.toHaveTextContent("followers");
  });
});
