import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GlassCard } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
});

describe("GlassCard", () => {
  it("renders content on a blurred, translucent panel", () => {
    render(<GlassCard heading="Frosted" blur={20} glassOpacity={15} />);
    const panel = screen.getByRole("heading", { name: "Frosted" }).parentElement!;

    expect(panel.style.backdropFilter).toContain("blur(20px)");
    expect(panel.style.backgroundColor).toContain("15%");
  });

  it("keeps the light orbs decorative", () => {
    const { container } = render(<GlassCard />);
    const orbs = container.querySelectorAll("[data-orb]");
    expect(orbs).toHaveLength(3);
    orbs.forEach((orb) => expect(orb).toHaveAttribute("aria-hidden", "true"));
  });

  it("animates the orbs and stops on unmount", () => {
    const cancel = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "animate", {
      configurable: true,
      value: vi.fn(() => ({ cancel })),
    });

    const { unmount } = render(<GlassCard animate />);
    expect(HTMLElement.prototype.animate).toHaveBeenCalledTimes(3);

    unmount();
    expect(cancel).toHaveBeenCalledTimes(3);
  });
});
