import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NotFoundPage } from "./component";

describe("NotFoundPage", () => {
  it("searches with a plain form, so it works before any script loads", () => {
    render(<NotFoundPage searchAction="/find" />);
    expect(screen.getByRole("search")).toHaveAttribute("action", "/find");
    expect(screen.getByRole("searchbox", { name: "Search the site" })).toHaveAttribute("name", "q");
  });

  it("offers places to go", () => {
    render(<NotFoundPage showSearch={false} />);
    expect(screen.queryByRole("search")).toBeNull();
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(["/", "/help", "/contact"]);
  });
});
