import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { FaqSection } from "./component";

const items = [
  { question: "Is it free?", answer: "Yes, forever." },
  { question: "Can I cancel?", answer: "Anytime | no questions asked." },
];

describe("FaqSection", () => {
  it("opens the first question and keeps answers that contain a bar", () => {
    const { container } = render(<FaqSection items={items} openFirst />);
    const details = container.querySelectorAll("details");
    expect(details).toHaveLength(2);
    expect(details[0]).toHaveAttribute("open");
    expect(details[1]).not.toHaveAttribute("open");
    expect(screen.getByText("Anytime | no questions asked.")).toBeInTheDocument();
  });

  it("opens a question when its summary is activated", async () => {
    const user = userEvent.setup();
    const { container } = render(<FaqSection items={items} openFirst={false} />);
    // Browsers also open it with Enter and Space; jsdom only simulates clicks.
    await user.click(screen.getByText("Is it free?"));
    expect(container.querySelector("details")).toHaveAttribute("open");
  });

  it("links to contact, and hides the line without a label", () => {
    const { rerender } = render(<FaqSection items={items} contactLabel="Email us" contactHref="mailto:hi@example.com" />);
    expect(screen.getByRole("link", { name: "Email us" })).toHaveAttribute("href", "mailto:hi@example.com");
    rerender(<FaqSection items={items} contactLabel="" />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
