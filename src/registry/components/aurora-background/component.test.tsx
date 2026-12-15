import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AuroraBackground } from "./component";

describe("AuroraBackground", () => {
  it("shows the heading by default and children when given", () => {
    const { rerender } = render(<AuroraBackground heading="Northern" />);
    expect(screen.getByText("Northern")).toBeInTheDocument();

    rerender(
      <AuroraBackground heading="Ignored">
        <a href="/start">Get started</a>
      </AuroraBackground>,
    );
    expect(screen.getByRole("link", { name: "Get started" })).toBeInTheDocument();
    expect(screen.queryByText("Ignored")).not.toBeInTheDocument();
  });

  it("applies intensity and softness to decorative light layers", () => {
    const { container } = render(<AuroraBackground intensity={50} blur={80} />);
    const blobs = container.querySelectorAll<HTMLElement>("[data-aurora]");

    expect(blobs).toHaveLength(3);
    blobs.forEach((blob) => {
      expect(blob).toHaveAttribute("aria-hidden", "true");
      expect(blob.style.opacity).toBe("0.5");
      expect(blob.style.filter).toBe("blur(80px)");
    });
  });
});
