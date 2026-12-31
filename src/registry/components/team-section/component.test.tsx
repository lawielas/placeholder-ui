import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TeamSection } from "./component";

describe("TeamSection", () => {
  it("puts names one heading level under the title", () => {
    render(<TeamSection headingLevel="h1" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("The people behind it");
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(4);
  });

  it("says whose link it is", () => {
    render(<TeamSection members={[{ name: "Ada Lovelace", role: "", bio: "", links: [{ label: "Email", href: "mailto:a@b.co" }] }]} />);
    expect(screen.getByRole("link", { name: "Email Ada Lovelace" })).toHaveAttribute("href", "mailto:a@b.co");
  });
});
