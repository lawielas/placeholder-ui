import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SpotlightCard } from "./component";

function getCard() {
  return screen.getByRole("heading").closest("div.group") as HTMLElement;
}

describe("SpotlightCard", () => {
  it("renders the heading and description", () => {
    render(
      <SpotlightCard heading="Analytics" description="Real-time insight" />,
    );

    expect(
      screen.getByRole("heading", { level: 3, name: "Analytics" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Real-time insight")).toBeInTheDocument();
  });

  it("renders children below the description", () => {
    render(
      <SpotlightCard>
        <a href="/docs">Read more</a>
      </SpotlightCard>,
    );
    expect(screen.getByRole("link", { name: "Read more" })).toBeInTheDocument();
  });

  it("centers the spotlight until the pointer moves", () => {
    render(<SpotlightCard />);
    const card = getCard();

    expect(card.style.getPropertyValue("--spotlight-x")).toBe("50%");
    expect(card.style.getPropertyValue("--spotlight-y")).toBe("50%");
  });

  it("tracks the pointer relative to the card", () => {
    const onPointerMove = vi.fn();
    render(<SpotlightCard onPointerMove={onPointerMove} />);
    const card = getCard();
    card.getBoundingClientRect = () =>
      ({ left: 100, top: 50, width: 300, height: 200 }) as DOMRect;

    fireEvent.pointerMove(card, { clientX: 160, clientY: 90 });

    expect(card.style.getPropertyValue("--spotlight-x")).toBe("60px");
    expect(card.style.getPropertyValue("--spotlight-y")).toBe("40px");
    expect(onPointerMove).toHaveBeenCalledOnce();
  });

  it("keeps the spotlight layer decorative", () => {
    render(<SpotlightCard />);
    const overlay = getCard().firstElementChild as HTMLElement;

    expect(overlay).toHaveAttribute("aria-hidden", "true");
    expect(overlay.className).toContain("pointer-events-none");
  });
});
