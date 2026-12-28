import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CtaBanner } from "./component";

describe("CtaBanner", () => {
  it("has a heading and real links", () => {
    render(<CtaBanner title="Ready?" primaryLabel="Go" primaryHref="/start" headingLevel="h1" />);
    expect(screen.getByRole("heading", { level: 1, name: "Ready?" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go" })).toHaveAttribute("href", "/start");
  });

  it("hides the second button without a label and neutralizes unsafe links", () => {
    render(<CtaBanner secondaryLabel="" primaryHref="javascript:alert(1)" />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link")).toHaveAttribute("href", "#");
  });
});
