import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AutoTextarea } from "./component";

describe("AutoTextarea", () => {
  it("counts down and describes the field with it", () => {
    render(<AutoTextarea maxLength={30} />);
    const field = screen.getByRole("textbox", { name: "What happened?" });
    expect(field).toHaveAccessibleDescription("Leave out passwords and card numbers. 30 left");
    fireEvent.change(field, { target: { value: "hello" } });
    expect(field).toHaveAccessibleDescription(/25 left/);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("keeps text over the limit, and says by how much", () => {
    render(<AutoTextarea maxLength={20} defaultValue={"x".repeat(23)} />);
    const field = screen.getByRole("textbox");
    expect(field).toHaveValue("x".repeat(23));
    expect(field).toBeInvalid();
    expect(screen.getByText("3 over the limit")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Over the limit");
  });

  it("follows a controlled value", () => {
    const { rerender } = render(<AutoTextarea value="one" onChange={() => {}} />);
    rerender(<AutoTextarea value="two" onChange={() => {}} />);
    expect(screen.getByRole("textbox")).toHaveValue("two");
  });
});
