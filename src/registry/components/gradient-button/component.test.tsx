import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { GradientButton } from "./component";

describe("GradientButton", () => {
  it("renders a type=button with its label", () => {
    render(<GradientButton label="Launch" />);

    const button = screen.getByRole("button", { name: "Launch" });
    expect(button).toHaveAttribute("type", "button");
  });

  it("lets children override the label", () => {
    render(<GradientButton label="Ignored">Custom child</GradientButton>);
    expect(screen.getByRole("button", { name: "Custom child" })).toBeInTheDocument();
  });

  it("falls back to a readable name when the label is blank", () => {
    render(<GradientButton label="   " />);
    expect(screen.getByRole("button", { name: "Button" })).toBeInTheDocument();
  });

  it("shows a decorative arrow only when enabled", () => {
    const { container, rerender } = render(<GradientButton showArrow />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");

    rerender(<GradientButton showArrow={false} />);
    expect(container.querySelector("svg")).toBeNull();
  });

  it("applies the configured gradient and spacing", () => {
    render(
      <GradientButton
        gradientAngle={45}
        gradientFrom="#000000"
        gradientTo="#FFFFFF"
        paddingX={30}
        paddingY={10}
      />,
    );
    const button = screen.getByRole("button");

    expect(button.style.background).toContain("linear-gradient(45deg");
    expect(button.style.padding).toBe("10px 30px");
  });

  it("forwards native button props", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<GradientButton onClick={onClick} type="submit" aria-describedby="hint" />);
    const button = screen.getByRole("button");

    await user.click(button);

    expect(onClick).toHaveBeenCalledOnce();
    expect(button).toHaveAttribute("type", "submit");
    expect(button).toHaveAttribute("aria-describedby", "hint");
  });

  it("does not fire clicks when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<GradientButton disabled onClick={onClick} />);

    await user.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });
});
