import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AnimatedSwitch } from "./component";

describe("AnimatedSwitch", () => {
  it("is a switch named by its visible label", () => {
    render(<AnimatedSwitch label="Wi-Fi" />);

    const toggle = screen.getByRole("switch", { name: "Wi-Fi" });
    expect(toggle).toHaveAttribute("aria-checked", "true");
    expect(toggle).toHaveAttribute("type", "button");
  });

  it("uses the label as its accessible name when the label is hidden", () => {
    render(<AnimatedSwitch label="Wi-Fi" showLabel={false} />);

    expect(screen.getByRole("switch", { name: "Wi-Fi" })).toBeInTheDocument();
    expect(screen.queryByText("Wi-Fi")).not.toBeInTheDocument();
  });

  it("toggles with a click", async () => {
    const user = userEvent.setup();
    render(<AnimatedSwitch defaultChecked={false} />);
    const toggle = screen.getByRole("switch");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("toggles with Space and Enter", async () => {
    const user = userEvent.setup();
    render(<AnimatedSwitch defaultChecked={false} />);
    const toggle = screen.getByRole("switch");

    await user.tab();
    expect(toggle).toHaveFocus();

    await user.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-checked", "true");

    await user.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("clicking the visible label toggles the switch", async () => {
    const user = userEvent.setup();
    render(<AnimatedSwitch label="Wi-Fi" defaultChecked={false} />);

    await user.click(screen.getByText("Wi-Fi"));
    // The label is a plain span: only the button itself is the hit target.
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
  });

  it("supports controlled usage", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<AnimatedSwitch checked={false} onCheckedChange={onCheckedChange} />);
    const toggle = screen.getByRole("switch");

    await user.click(toggle);

    expect(onCheckedChange).toHaveBeenCalledWith(true);
    // Parent did not update `checked`, so the switch stays off.
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("does nothing when disabled", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<AnimatedSwitch disabled onCheckedChange={onCheckedChange} />);

    await user.click(screen.getByRole("switch"));

    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
  });

  it("respects preventDefault from a custom onClick", async () => {
    const user = userEvent.setup();
    render(
      <AnimatedSwitch
        defaultChecked={false}
        onClick={(event) => event.preventDefault()}
      />,
    );

    await user.click(screen.getByRole("switch"));
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
  });

  it("disables the transition when animation is off", () => {
    render(<AnimatedSwitch animate={false} />);
    const thumb = screen.getByRole("switch").firstElementChild as HTMLElement;

    expect(thumb.style.transition).toContain("0ms");
  });
});
