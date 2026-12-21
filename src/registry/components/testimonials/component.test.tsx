import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Testimonials } from "./component";

describe("Testimonials", () => {
  it("marks each quote up as a figure with a blockquote and who said it", () => {
    const { container } = render(<Testimonials quotes={[
      { quote: "Great tool.", name: "Ada Lovelace", role: "Engineer" },
      { quote: "Fast.", name: "Alan Turing", role: "" },
    ]} />);
    expect(screen.getAllByRole("figure")).toHaveLength(2);
    expect(container.querySelectorAll("blockquote")).toHaveLength(2);
    expect(screen.getAllByRole("figure")[0]).toHaveTextContent("Ada Lovelace");
    expect(screen.getByText("Engineer")).toBeInTheDocument();
  });

  it("skips lines without a name", () => {
    render(<Testimonials quotes={[
      { quote: "No name here", name: "", role: "" },
      { quote: "Fine.", name: "Grace", role: "" },
    ]} />);
    expect(screen.getAllByRole("figure")).toHaveLength(1);
  });
});
