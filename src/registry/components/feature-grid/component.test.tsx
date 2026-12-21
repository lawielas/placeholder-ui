import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FeatureGrid } from "./component";

const ICON = "M4 4h16v16H4Z";

describe("FeatureGrid", () => {
  it("lists each feature with a heading one level under the title", () => {
    render(
      <FeatureGrid
        title="Why us"
        features={[
          { icon: ICON, title: "Fast", description: "Quick." },
          { icon: ICON, title: "Safe", description: "Locked." },
          { icon: ICON, title: " ", description: "Skipped: no title." },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Why us" })).toBeInTheDocument();
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(within(items[1]).getByRole("heading", { level: 3, name: "Safe" })).toBeInTheDocument();
  });

  it("draws the picked icon, kept decorative, and hides an empty eyebrow", () => {
    const { container } = render(<FeatureGrid eyebrow="" features={[{ icon: ICON, title: "Fast", description: "" }]} />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("svg path")).toHaveAttribute("d", ICON);
    expect(screen.queryByText("Why teams switch")).not.toBeInTheDocument();
  });

  it("puts sub-headings at h2 when the title is an h1", () => {
    render(<FeatureGrid headingLevel="h1" />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 }).length).toBeGreaterThan(0);
  });
});
