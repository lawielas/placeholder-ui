import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Carousel } from "./component";

describe("Carousel", () => {
  it("names the region and numbers the slides", () => {
    render(<Carousel />);
    expect(screen.getByRole("region", { name: "Weekend trips" })).toHaveAttribute("aria-roledescription", "carousel");
    expect(screen.getByRole("listitem", { name: "2 of 5" })).toHaveTextContent("Tromsø");
  });

  it("follows the scroll position and stops at the ends", () => {
    render(<Carousel />);
    const track = screen.getByRole("list");
    // jsdom has no layout: give the slides one.
    Array.from(track.children).forEach((slide, index) => Object.defineProperty(slide, "offsetLeft", { value: index * 100 }));
    const next = screen.getByRole("button", { name: "Next slide" });
    expect(screen.getByRole("button", { name: "Previous slide" })).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(next);
    expect(track.scrollLeft).toBe(100);
    track.scrollLeft = 400;
    fireEvent.scroll(track);
    expect(screen.getByRole("status")).toHaveTextContent("Slide 5 of 5");
    expect(next).toHaveAttribute("aria-disabled", "true");
  });

  it("takes your own slides, and needs no controls when they all fit", () => {
    render(
      <Carousel perView={2}>
        <p>One</p>
        <p>Two</p>
      </Carousel>,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
