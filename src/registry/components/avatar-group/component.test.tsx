import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AvatarGroup } from "./component";

const people = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson", "Margaret Hamilton"];

describe("AvatarGroup", () => {
  it("is a list named by its label, with each person named", () => {
    render(<AvatarGroup label="Reviewers" people={people.slice(0, 2)} max={4} />);
    const list = screen.getByRole("list", { name: "Reviewers" });
    expect(within(list).getAllByRole("img").map((img) => img.getAttribute("aria-label"))).toEqual(["Ada Lovelace", "Grace Hopper"]);
    expect(within(list).getByRole("img", { name: "Ada Lovelace" })).toHaveTextContent("AL");
  });

  it("folds the rest into +N, which still names them", () => {
    render(<AvatarGroup people={people} max={2} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("img", { name: "and 3 more: Alan Turing, Katherine Johnson and Margaret Hamilton" })).toHaveTextContent("+3");
  });

  it("never hides just one person behind +1", () => {
    render(<AvatarGroup people={people.slice(0, 3)} max={2} />);
    expect(screen.getAllByRole("img")).toHaveLength(3);
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });

  it("gives the same name the same color every time", () => {
    const { rerender } = render(<AvatarGroup people={["Grace Hopper"]} colorful />);
    const first = screen.getByRole("img").style.backgroundColor;
    rerender(<AvatarGroup people={["Ada Lovelace", "Grace Hopper"]} colorful />);
    expect(screen.getByRole("img", { name: "Grace Hopper" }).style.backgroundColor).toBe(first);
  });
});
