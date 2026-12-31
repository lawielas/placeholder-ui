import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RankedBars } from "./component";

const data = [
  { label: "B", value: 25, href: "" },
  { label: "A", value: 75, href: "/a" },
];

describe("RankedBars", () => {
  it("ranks rows, with value and share as text", () => {
    render(<RankedBars data={data} />);
    const rows = screen.getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("A7575%");
    expect(rows[1]).toHaveTextContent("B2525%");
    expect(screen.getByRole("link", { name: "A" })).toHaveAttribute("href", "/a");
  });

  it("keeps the given order when asked, and copes with only zeros", () => {
    render(<RankedBars data={data.map((row) => ({ ...row, value: 0 }))} sort="as listed" />);
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("B00%");
  });
});
