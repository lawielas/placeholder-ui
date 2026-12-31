import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BlogList } from "./component";

const post = { title: "Hello", excerpt: "World", category: "News", author: "Ada", date: "2026-03-01", href: "/hello" };

describe("BlogList", () => {
  it("makes each post an article whose link is just its title", () => {
    render(<BlogList posts={[post]} allLabel="" />);
    expect(screen.getByRole("article")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAccessibleName("Hello");
  });

  it("writes dates the same in every time zone, and survives a bad one", () => {
    render(<BlogList posts={[post, { ...post, date: "soon" }]} />);
    expect(screen.getByText("Mar 1, 2026")).toHaveAttribute("datetime", "2026-03-01");
    expect(screen.getByText("soon")).toBeInTheDocument();
  });
});
