import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ParticleNetwork } from "./component";

describe("ParticleNetwork", () => {
  it("draws on a decorative canvas behind the content", () => {
    const { container } = render(<ParticleNetwork heading="Nodes" />);
    expect(container.querySelector("canvas")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Nodes")).toBeInTheDocument();
  });

  it("shows children in place of the heading", () => {
    render(
      <ParticleNetwork heading="Ignored">
        <a href="/docs">Read the docs</a>
      </ParticleNetwork>,
    );
    expect(screen.getByRole("link", { name: "Read the docs" })).toBeInTheDocument();
    expect(screen.queryByText("Ignored")).not.toBeInTheDocument();
  });
});
