import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GlassOrbs } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
});

describe("GlassOrbs", () => {
  it("puts the content on a frosted panel, with decorative orbs behind", () => {
    const { container } = render(<GlassOrbs heading="Hello" glassBlur={12} glassOpacity={20} />);
    const panel = screen.getByText("Hello").parentElement!;

    expect(panel.style.backdropFilter).toBe("blur(12px) saturate(160%)");
    expect(panel.style.backgroundColor).toContain("20%");
    const orbs = container.querySelectorAll("[data-orb]");
    expect(orbs).toHaveLength(3);
    orbs.forEach((orb) => expect(orb).toHaveAttribute("aria-hidden", "true"));
  });

  it("drops the panel when asked and shows children instead of the heading", () => {
    render(
      <GlassOrbs showPanel={false} heading="Ignored">
        <a href="/start">Start</a>
      </GlassOrbs>,
    );
    expect(screen.getByRole("link", { name: "Start" }).parentElement!.style.backdropFilter).toBe("");
    expect(screen.queryByText("Ignored")).not.toBeInTheDocument();
  });

  it("animates the orbs and stops on unmount", () => {
    const cancel = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: vi.fn(() => ({ cancel })) });

    const { unmount } = render(<GlassOrbs speed={10} />);
    expect(HTMLElement.prototype.animate).toHaveBeenCalledTimes(3);
    unmount();
    expect(cancel).toHaveBeenCalledTimes(3);
  });
});
