import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Timeline } from "./component";

const events = [
  { icon: "M5 12h14", title: "Released", time: "Today", description: "Version 2." },
  { icon: "M5 12h14", title: "Created", time: "", description: "" },
];

describe("Timeline", () => {
  it("is an ordered list named by its label", () => {
    render(<Timeline label="Activity" events={events} />);
    const list = screen.getByRole("list", { name: "Activity" });
    expect(list.tagName).toBe("OL");
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
  });

  it("marks the latest event for screen readers when it's highlighted", () => {
    const { rerender } = render(<Timeline events={events} highlightLatest />);
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent(/^Latest: Released, Today/);
    rerender(<Timeline events={events} highlightLatest={false} />);
    expect(screen.queryByText("Latest:")).not.toBeInTheDocument();
  });

  it("leaves out an empty time and note", () => {
    render(<Timeline events={events} />);
    expect(screen.getAllByRole("listitem")[1]).toHaveTextContent(/^Created$/);
  });

  it("keeps icons out of the accessibility tree", () => {
    const { container } = render(<Timeline events={events} />);
    for (const svg of container.querySelectorAll("svg")) expect(svg.closest("[aria-hidden='true']")).not.toBeNull();
  });
});
