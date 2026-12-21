import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DetailsList } from "./component";

const items = [
  { term: "Plan", detail: "Pro" },
  { term: "Seats", detail: "12" },
];

describe("DetailsList", () => {
  it("pairs terms and details on a description list named by the title", () => {
    const { container } = render(<DetailsList title="Billing" items={items} />);
    const list = container.querySelector("dl")!;
    expect(list).toHaveAccessibleName("Billing");
    expect([...list.querySelectorAll("dt")].map((dt) => dt.textContent)).toEqual(["Plan", "Seats"]);
    expect([...list.querySelectorAll("dd")].map((dd) => dd.textContent)).toEqual(["Pro", "12"]);
  });

  it("has no name or title when the title is empty", () => {
    const { container } = render(<DetailsList title="" items={items} />);
    expect(container.querySelector("dl")).not.toHaveAttribute("aria-labelledby");
    expect(screen.queryByText("Billing")).not.toBeInTheDocument();
  });
});
