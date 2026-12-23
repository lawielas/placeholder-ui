import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GlassTiles } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
});

describe("GlassTiles", () => {
  it("cuts the glass into tiles of the chosen size", () => {
    const { container } = render(<GlassTiles tileSize={60} gap={5} />);
    const glass = container.querySelector<HTMLElement>("[data-glass]")!;

    expect(glass).toHaveAttribute("aria-hidden", "true");
    expect(glass.style.maskSize).toBe("60px 60px");
    expect(glass.style.maskImage).toContain("calc(100% - 5px)");
  });

  it("draws each light twice, sharp and frosted, and moves both copies", () => {
    const cancel = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: vi.fn(() => ({ cancel })) });

    const { container, unmount } = render(<GlassTiles frost={20} />);
    expect(container.querySelectorAll("[data-tile-light]")).toHaveLength(6);
    expect(container.querySelector<HTMLElement>("[data-glass] [style*='blur']")!.style.filter).toBe("blur(20px)");
    expect(HTMLElement.prototype.animate).toHaveBeenCalledTimes(6);
    unmount();
    expect(cancel).toHaveBeenCalledTimes(6);
  });

  it("shows children in place of the heading", () => {
    render(
      <GlassTiles heading="Ignored">
        <h1>Welcome</h1>
      </GlassTiles>,
    );
    expect(screen.getByRole("heading", { name: "Welcome" })).toBeInTheDocument();
    expect(screen.queryByText("Ignored")).not.toBeInTheDocument();
  });
});
