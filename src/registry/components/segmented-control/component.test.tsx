import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SegmentedControl } from "./component";

describe("SegmentedControl", () => {
  it("is a labelled group of native radios", () => {
    render(<SegmentedControl label="Period" options={["Day", "Week", "Month"]} defaultIndex={1} />);

    expect(screen.getByRole("group", { name: "Period" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
    expect(screen.getByRole("radio", { name: "Week" })).toBeChecked();
  });

  it("selects an option and reports it", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SegmentedControl options={["Day", "Week", "Month"]} onChange={onChange} />);

    await user.click(screen.getByText("Month"));

    expect(screen.getByRole("radio", { name: "Month" })).toBeChecked();
    expect(onChange).toHaveBeenCalledWith("Month", 2);
  });

  it("caps the default index to the options", () => {
    render(<SegmentedControl options={["A", "B"]} defaultIndex={5} />);
    expect(screen.getByRole("radio", { name: "B" })).toBeChecked();
  });
});
