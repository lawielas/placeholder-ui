import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EmojiRating } from "./component";

describe("EmojiRating", () => {
  it("is a group of radios named by word, not emoji", () => {
    render(<EmojiRating question="How was it?" />);
    expect(screen.getByRole("group", { name: "How was it?" })).toBeInTheDocument();
    const radios = screen.getAllByRole("radio");
    ["Terrible", "Bad", "Okay", "Good", "Great"].forEach((name, index) => expect(radios[index]).toHaveAccessibleName(name));
    expect(screen.getByRole("radio", { name: "Great" })).toBeInTheDocument();
  });

  it("selects a face, reports it and announces the thanks", () => {
    const onChange = vi.fn();
    const { container } = render(<EmojiRating onChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "Good" }));
    expect(screen.getByRole("radio", { name: "Good" })).toBeChecked();
    expect(onChange).toHaveBeenCalledWith(4, "Good");
    expect(container.querySelector("[aria-live]")).toHaveTextContent("Good. Thanks for your feedback!");
  });

  it("submits a 1–5 value under the given name", () => {
    render(<EmojiRating name="rating" />);
    expect(screen.getByRole("radio", { name: "Terrible" })).toHaveAttribute("value", "1");
    expect(screen.getByRole("radio", { name: "Great" })).toHaveAttribute("name", "rating");
  });

  it("uses as many faces as both lists allow", () => {
    render(<EmojiRating faces={[{ emoji: "👎", label: "No" }, { emoji: "👍", label: "Yes" }]} />);
    expect(screen.getAllByRole("radio")).toHaveLength(2);
  });
});
