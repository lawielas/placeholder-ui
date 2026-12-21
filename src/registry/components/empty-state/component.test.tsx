import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EmptyState } from "./component";

describe("EmptyState", () => {
  it("has a heading at the chosen level and its actions as links", () => {
    render(<EmptyState title="No files" headingLevel="h3" actionLabel="Upload" actionHref="/upload" secondaryLabel="Help" secondaryHref="#help" />);
    expect(screen.getByRole("heading", { level: 3, name: "No files" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Upload" })).toHaveAttribute("href", "/upload");
    expect(screen.getByRole("link", { name: "Help" })).toHaveAttribute("href", "#help");
  });

  it("hides actions with no label", () => {
    render(<EmptyState actionLabel="" secondaryLabel="" />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("neutralizes unsafe links", () => {
    render(<EmptyState actionLabel="Go" actionHref={"javascript:alert(1)"} />);
    expect(screen.getByRole("link", { name: "Go" })).toHaveAttribute("href", "#");
  });
});
