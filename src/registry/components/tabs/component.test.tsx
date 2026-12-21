import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Tabs } from "./component";

const setup = (props: Parameters<typeof Tabs>[0] = {}) => {
  const user = userEvent.setup();
  render(<Tabs labels={["One", "Two", "Three"]} {...props} />);
  return { user, tab: (name: string) => screen.getByRole("tab", { name }) };
};

describe("Tabs", () => {
  it("links each tab to its panel and shows only the active one", () => {
    const { tab } = setup();

    expect(tab("One")).toHaveAttribute("aria-selected", "true");
    const panel = screen.getByRole("tabpanel", { name: "One" });
    expect(panel).toHaveTextContent("Content for One.");
    expect(tab("One")).toHaveAttribute("aria-controls", panel.id);
    expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
  });

  it("keeps only the active tab in the Tab order", () => {
    const { tab } = setup();

    expect(tab("One")).toHaveAttribute("tabindex", "0");
    expect(tab("Two")).toHaveAttribute("tabindex", "-1");
  });

  it("activates tabs on click", async () => {
    const onChange = vi.fn();
    const { user, tab } = setup({ onChange });

    await user.click(tab("Three"));

    expect(tab("Three")).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "Three" })).toBeVisible();
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it("moves with arrow keys (wrapping), Home and End", async () => {
    const { user, tab } = setup();

    await user.tab();
    expect(tab("One")).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(tab("Two")).toHaveFocus();
    expect(tab("Two")).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(tab("Three")).toHaveFocus();

    await user.keyboard("{Home}");
    expect(tab("One")).toHaveFocus();

    await user.keyboard("{End}");
    expect(tab("Three")).toHaveFocus();
  });

  it("moves focus from the tab list into the panel with Tab", async () => {
    const { user } = setup();

    await user.tab();
    await user.tab();

    expect(screen.getByRole("tabpanel")).toHaveFocus();
  });

  it("renders real content and a default tab", () => {
    render(
      <Tabs
        defaultIndex={1}
        items={[
          { label: "Code", content: <pre>npm i</pre> },
          { label: "Preview", content: <p>Looks good</p> },
        ]}
      />,
    );

    expect(screen.getByRole("tab", { name: "Preview" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Looks good")).toBeVisible();
  });
});
