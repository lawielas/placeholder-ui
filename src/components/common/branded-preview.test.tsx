import { act, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

import { DEFAULT_KIT } from "@/studio/brand-kit";
import { setBrandKit, setPreviewMode } from "@/studio/brand-kit-store";

import { BrandedPreview } from "./branded-preview";

const teal = { ...DEFAULT_KIT, light: { ...DEFAULT_KIT.light, primary: "#0F766E" }, dark: { ...DEFAULT_KIT.dark, primary: "#5EEAD4" } };

afterEach(() => {
  window.localStorage.clear();
  act(() => setPreviewMode("light"));
});

describe("BrandedPreview", () => {
  it("renders the component's defaults on the server", () => {
    expect(renderToString(<BrandedPreview slug="ripple-button" />)).toContain("background-color:#4F46E5");
  });

  it("follows the site-wide brand kit and the Light/Dark preview", () => {
    const { container } = render(<BrandedPreview slug="ripple-button" />);
    const button = () => container.querySelector("button")!;
    expect(button()).toHaveStyle({ backgroundColor: "#4F46E5" });

    act(() => setBrandKit({ kit: teal, enabled: true }));
    expect(button()).toHaveStyle({ backgroundColor: "#0F766E" });

    act(() => setPreviewMode("dark"));
    expect(button()).toHaveStyle({ backgroundColor: "#5EEAD4" });
    expect(container.firstElementChild).toHaveAttribute("data-mode", "dark");

    act(() => setBrandKit({ kit: teal, enabled: false }));
    expect(button()).toHaveStyle({ backgroundColor: "#4F46E5" });
  });

  it("renders nothing for an unknown component", () => {
    const { container } = render(<BrandedPreview slug="nope" />);
    expect(container).toBeEmptyDOMElement();
  });
});
