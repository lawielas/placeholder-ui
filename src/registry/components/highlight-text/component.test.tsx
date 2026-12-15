import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { HighlightText } from "./component";

afterEach(() => {
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
  vi.unstubAllGlobals();
});

describe("HighlightText", () => {
  it("marks the highlighted words with a <mark>", () => {
    render(<HighlightText before="It is" highlight="important" after="to read." />);
    const mark = screen.getByText("important");

    expect(mark.tagName).toBe("MARK");
    expect(mark.parentElement).toHaveTextContent("It is important to read.");
  });

  it("draws the highlight from empty to full", () => {
    const animate = vi.fn(() => ({ cancel: vi.fn(), onfinish: null }));
    Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });
    render(<HighlightText highlight="this" startOnView={false} variant="underline" />);

    expect(animate).toHaveBeenCalledWith(
      [{ backgroundSize: "0% 0.18em" }, { backgroundSize: "100% 0.18em" }],
      expect.objectContaining({ fill: "forwards" }),
    );
  });

  it("shows the full highlight with reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    render(<HighlightText highlight="this" variant="marker" />);
    expect(screen.getByText("this").style.backgroundSize).toBe("100% 100%");
  });

  it("keeps the normal style prop", () => {
    render(<HighlightText highlight="x" style={{ marginTop: 4 }} />);
    expect(screen.getByText("x").parentElement!.style.marginTop).toBe("4px");
  });
});
