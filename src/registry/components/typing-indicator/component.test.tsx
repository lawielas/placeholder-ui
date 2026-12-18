import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TypingIndicator } from "./component";

describe("TypingIndicator", () => {
  it("is a status that says who's typing; the dots are decorative", () => {
    const { container } = render(<TypingIndicator name="Ada" />);
    expect(screen.getByRole("status")).toHaveTextContent("Ada is typing");
    expect(container.querySelectorAll(".animate-bounce")).toHaveLength(3);
    expect(container.querySelector(".animate-bounce")).toHaveClass("motion-reduce:animate-pulse");
  });

  it("staggers the dots so they ripple", () => {
    const { container } = render(<TypingIndicator speed={900} />);
    const delays = [...container.querySelectorAll<HTMLElement>(".animate-bounce")].map((dot) => dot.style.animationDelay);
    expect(delays).toEqual(["0ms", "150ms", "300ms"]);
  });

  it("says just Typing without a name", () => {
    render(<TypingIndicator name="" showName={false} />);
    expect(screen.getByRole("status")).toHaveTextContent(/^Typing$/);
  });
});
