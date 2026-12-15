import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GradientText } from "./component";

describe("GradientText", () => {
  it("renders the chosen element", () => {
    render(<GradientText as="h1" text="Hello" />);
    expect(screen.getByRole("heading", { level: 1, name: "Hello" })).toBeInTheDocument();
  });

  it("can render as a paragraph", () => {
    render(<GradientText as="p" text="Plain" />);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.getByText("Plain").tagName).toBe("P");
  });

  it("keeps the text readable by assistive tech", () => {
    render(<GradientText text="Visible" />);
    expect(screen.getByText("Visible")).toHaveClass("bg-clip-text", "text-transparent");
  });

  it("renders without the Web Animations API (e.g. older browsers, jsdom)", () => {
    expect(() => render(<GradientText animate />)).not.toThrow();
  });
});
