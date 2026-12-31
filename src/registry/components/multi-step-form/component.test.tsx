import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { MultiStepForm } from "./component";

const steps = [
  { title: "You", text: "", fields: ["Name*", "Email*"] },
  { title: "Extra", text: "", fields: ["Notes"] },
];
const fill = (name: RegExp, value: string) => fireEvent.change(screen.getByRole("textbox", { name }), { target: { value } });
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("MultiStepForm", () => {
  it("won't go on until the step is right, and focuses the first problem", () => {
    render(<MultiStepForm steps={steps} />);
    fill(/Name/, "Ada");
    fill(/Email/, "ada");
    press("Continue");
    expect(screen.getByRole("textbox", { name: /Email/ })).toHaveFocus();
    expect(screen.getByRole("textbox", { name: /Email/ })).toHaveAccessibleDescription(/doesn't look like/);
    expect(screen.getByText("Step 1 of 3")).toBeInTheDocument();
  });

  it("keeps answers through every step, then sends them by label", async () => {
    const onSubmit = vi.fn();
    render(<MultiStepForm steps={steps} onSubmit={onSubmit} submitLabel="Send" />);
    fill(/Name/, "Ada");
    fill(/Email/, "ada@example.com");
    press("Continue");
    expect(screen.getByRole("heading", { name: "Extra" })).toHaveFocus();
    press("Back");
    expect(screen.getByRole("textbox", { name: /Name/ })).toHaveValue("Ada");
    press("Continue");
    press("Continue");
    expect(screen.getByRole("heading", { name: "Check your answers" })).toHaveFocus();
    expect(screen.getByText("Not answered")).toBeInTheDocument();
    press("Change You");
    expect(screen.getByRole("heading", { name: "You" })).toHaveFocus();
    press("Continue");
    press("Continue");
    press("Send");
    await waitFor(() => expect(screen.getByRole("heading", { name: "Request sent" })).toHaveFocus());
    expect(onSubmit).toHaveBeenCalledWith({ Name: "Ada", Email: "ada@example.com", Notes: "" });
  });

  it("stays put when sending fails", async () => {
    render(
      <MultiStepForm
        steps={[{ title: "Only", text: "", fields: ["Notes"] }]}
        showReview={false}
        submitLabel="Send"
        onSubmit={() => Promise.reject(new Error("x"))}
      />,
    );
    fill(/Notes/, "Hi");
    press("Send");
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("try again"));
    expect(screen.getByRole("textbox")).toHaveValue("Hi");
  });
});
