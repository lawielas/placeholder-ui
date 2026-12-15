import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { StarRating } from "./component";

describe("StarRating", () => {
  it("is a group of native radios with readable names", () => {
    render(<StarRating label="Rate us" max={5} defaultValue={3} />);

    expect(screen.getByRole("group", { name: "Rate us" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    expect(screen.getByRole("radio", { name: "3 stars" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "1 star" })).not.toBeChecked();
  });

  it("selects a rating on click", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<StarRating defaultValue={0} onChange={onChange} />);

    await user.click(screen.getByRole("radio", { name: "5 stars" }));

    expect(screen.getByRole("radio", { name: "5 stars" })).toBeChecked();
    expect(onChange).toHaveBeenCalledWith(5);
  });

  it("names hearts as hearts and caps the starting value", () => {
    render(<StarRating icon="heart" max={3} defaultValue={9} />);
    expect(screen.getByRole("radio", { name: "3 hearts" })).toBeChecked();
  });
});
