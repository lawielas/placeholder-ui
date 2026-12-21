import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Marquee } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
});

describe("Marquee", () => {
  it("lists items once for screen readers and hides the loop copy", () => {
    render(<Marquee items={["One", "Two", "Three"]} />);
    const lists = screen.getAllByRole("list", { hidden: true });

    expect(lists).toHaveLength(2);
    expect(lists[1]).toHaveAttribute("aria-hidden", "true");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("pauses and resumes with an accessible button", async () => {
    const pause = vi.fn();
    const play = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "animate", {
      configurable: true,
      value: vi.fn(() => ({ pause, play, cancel: vi.fn() })),
    });
    const user = userEvent.setup();
    render(<Marquee items={["A", "B"]} />);

    await user.click(screen.getByRole("button", { name: "Pause scrolling text" }));
    expect(pause).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Play scrolling text" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Play scrolling text" }));
    expect(play).toHaveBeenCalled();
  });

  it("can hide the pause button and use custom nodes", () => {
    render(<Marquee showPauseButton={false} itemNodes={[<a key="a" href="/a">Alpha</a>]} />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Alpha" })).toBeInTheDocument();
  });
});
