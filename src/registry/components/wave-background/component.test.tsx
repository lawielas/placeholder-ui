import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { WaveBackground } from "./component";

afterEach(() => vi.unstubAllGlobals());

describe("WaveBackground", () => {
  it("shows the content and hides the waves from screen readers", () => {
    const { container } = render(<WaveBackground heading="Hello" layers={3} />);
    expect(screen.getByText("Hello")).toBeInTheDocument();
    expect(container.querySelectorAll("[aria-hidden='true'] svg")).toHaveLength(3);
  });

  it("animates each layer, and not with reduced motion", () => {
    const animate = vi.fn(() => ({ cancel: vi.fn() }));
    Object.defineProperty(SVGElement.prototype, "animate", { value: animate, configurable: true });
    const { unmount } = render(<WaveBackground layers={2} />);
    expect(animate).toHaveBeenCalledTimes(2);
    unmount();

    animate.mockClear();
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    render(<WaveBackground layers={2} />);
    expect(animate).not.toHaveBeenCalled();
    delete (SVGElement.prototype as { animate?: unknown }).animate;
  });

  it("renders your own content", () => {
    render(
      <WaveBackground>
        <h1>Custom</h1>
      </WaveBackground>,
    );
    expect(screen.getByRole("heading", { name: "Custom" })).toBeInTheDocument();
  });
});
