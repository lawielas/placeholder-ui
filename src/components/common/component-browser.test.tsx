import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { ComponentBrowser, type BrowserItem } from "./component-browser";

const item = (
  slug: string,
  name: string,
  category: string,
  tags: string[],
): BrowserItem => ({
  slug,
  name,
  description: `${name} description`,
  category,
  categoryLabel: category,
  tags,
  card: <article aria-label={name}>{name}</article>,
});

const items = [
  item("gradient-button", "Gradient Button", "buttons", ["gradient"]),
  item("shimmer-button", "Shimmer Button", "buttons", ["animated"]),
  item("alert", "Alert", "feedback", ["banner"]),
];

const categories = [
  { id: "buttons", label: "Buttons" },
  { id: "cards", label: "Cards" },
  { id: "feedback", label: "Feedback" },
];

function setup() {
  const user = userEvent.setup();
  render(<ComponentBrowser items={items} categories={categories} />);
  const cards = () =>
    screen
      .queryAllByRole("article")
      .map((card) => card.getAttribute("aria-label"));
  return {
    user,
    cards,
    search: screen.getByRole("searchbox", { name: "Search components" }),
  };
}

describe("ComponentBrowser", () => {
  it("shows every component and only categories that have some", () => {
    const { cards } = setup();
    const filters = within(
      screen.getByRole("group", { name: "Filter by category" }),
    );

    expect(cards()).toEqual(["Gradient Button", "Shimmer Button", "Alert"]);
    expect(filters.getByRole("button", { name: /Buttons/ })).toHaveTextContent(
      "2",
    );
    expect(
      filters.queryByRole("button", { name: /Cards/ }),
    ).not.toBeInTheDocument();
  });

  it("filters as you type and reports the count", async () => {
    const { user, cards, search } = setup();

    await user.type(search, "shim");

    expect(cards()).toEqual(["Shimmer Button"]);
    expect(screen.getByText("1 of 3 components")).toBeInTheDocument();
  });

  it("filters by category and toggles it off again", async () => {
    const { user, cards } = setup();
    const feedback = screen.getByRole("button", { name: /Feedback/ });

    await user.click(feedback);
    expect(feedback).toHaveAttribute("aria-pressed", "true");
    expect(cards()).toEqual(["Alert"]);

    await user.click(feedback);
    expect(cards()).toHaveLength(3);
  });

  it("shows an empty state that clears all filters", async () => {
    const { user, cards, search } = setup();

    await user.click(screen.getByRole("button", { name: /Feedback/ }));
    await user.type(search, "button");
    expect(screen.getByText("No components match")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(cards()).toHaveLength(3);
    expect(search).toHaveValue("");
    expect(search).toHaveFocus();
  });

  it("focuses search with / and clears it with Escape", async () => {
    const { user, cards, search } = setup();

    await user.keyboard("/");
    expect(search).toHaveFocus();
    expect(search).toHaveValue("");

    await user.keyboard("alert");
    expect(cards()).toEqual(["Alert"]);

    await user.keyboard("{Escape}");
    expect(search).toHaveValue("");
    expect(cards()).toHaveLength(3);
  });

  it("clears the query with the clear button", async () => {
    const { user, search } = setup();

    await user.type(search, "alert");
    await user.click(screen.getByRole("button", { name: "Clear search" }));

    expect(search).toHaveValue("");
  });
});
