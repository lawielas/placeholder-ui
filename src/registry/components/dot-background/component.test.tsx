import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DotBackground } from "./component";

describe("DotBackground", () => {
  it("shows the heading by default", () => {
    render(<DotBackground heading="Welcome" />);
    expect(screen.getByText("Welcome")).toBeInTheDocument();
  });

  it("lets children replace the heading", () => {
    render(
      <DotBackground heading="Ignored">
        <button type="button">Get started</button>
      </DotBackground>,
    );
    expect(screen.getByRole("button", { name: "Get started" })).toBeInTheDocument();
    expect(screen.queryByText("Ignored")).not.toBeInTheDocument();
  });

  it("keeps the pattern decorative and only masks when fading", () => {
    const { container, rerender } = render(<DotBackground fade />);
    const pattern = container.querySelector("[aria-hidden='true']") as HTMLElement;
    expect(pattern.style.maskImage).toContain("radial-gradient");

    rerender(<DotBackground fade={false} />);
    expect(pattern.style.maskImage).toBe("");
  });
});
