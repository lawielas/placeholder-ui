import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { saveLastStudio } from "@/lib/last-studio";

import { StudioLink } from "./studio-link";

const names = { "glass-card": "Glass Card", dock: "Dock" };

afterEach(() => localStorage.clear());

describe("StudioLink", () => {
  it("opens the gallery on a first visit", () => {
    render(<StudioLink names={names} />);
    expect(screen.getByRole("link", { name: "Open studio" })).toHaveAttribute("href", "/components");
  });

  it("continues the last component, with its settings", () => {
    saveLastStudio("glass-card", "?blur=20");
    render(<StudioLink names={names} />);
    expect(screen.getByRole("link", { name: "Continue: Glass Card" })).toHaveAttribute(
      "href",
      "/components/glass-card?blur=20",
    );
  });

  it("updates when another studio is opened", () => {
    render(<StudioLink names={names} />);
    act(() => saveLastStudio("dock", ""));
    expect(screen.getByRole("link", { name: "Continue: Dock" })).toHaveAttribute("href", "/components/dock");
  });

  it("falls back to the gallery for a component that no longer exists", () => {
    saveLastStudio("retro-grid", "");
    render(<StudioLink names={names} />);
    expect(screen.getByRole("link", { name: "Open studio" })).toHaveAttribute("href", "/components");
  });

  it("keeps the component name in the accessible name when shown compactly", () => {
    saveLastStudio("dock", "");
    render(<StudioLink names={names} compact />);
    expect(screen.getByRole("link", { name: "Continue: Dock" })).toBeInTheDocument();
  });
});
