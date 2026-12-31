import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PostCard } from "./component";

describe("PostCard", () => {
  it("has one link, named by the title alone", () => {
    render(<PostCard title="Hello" href="/hello" />);
    expect(screen.getByRole("link")).toHaveAccessibleName("Hello");
    expect(screen.getByRole("link")).toHaveAttribute("href", "/hello");
  });

  it("writes the date for people and machines, and hides an unknown reading time", () => {
    render(<PostCard date="2026-01-31" minutes={0} />);
    expect(screen.getByText("Jan 31, 2026")).toHaveAttribute("datetime", "2026-01-31");
    expect(screen.queryByText(/min read/)).toBeNull();
  });
});
