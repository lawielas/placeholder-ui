import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { SettingsPanel } from "./component";

describe("SettingsPanel", () => {
  it("labels every field and groups them by their visible headings", () => {
    render(<SettingsPanel name="Ada" email="ada@example.com" />);
    expect(screen.getByRole("group", { name: "Profile" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Ada");
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveValue("ada@example.com");
    expect(screen.getByRole("textbox", { name: "Bio" })).toHaveAccessibleDescription("A sentence or two for your profile.");
  });

  it("toggles notification switches, described by their hint", async () => {
    const user = userEvent.setup();
    render(<SettingsPanel notifications={[
      { label: "Mentions", hint: "When someone mentions you", on: false },
    ]} />);
    const mentions = screen.getByRole("switch", { name: "Mentions" });
    expect(mentions).toHaveAccessibleDescription("When someone mentions you");
    expect(mentions).toHaveAttribute("aria-checked", "false");
    await user.click(mentions);
    expect(mentions).toHaveAttribute("aria-checked", "true");
  });

  it("confirms a save in a status message, and Cancel restores the switches", async () => {
    const user = userEvent.setup();
    render(<SettingsPanel notifications={[
      { label: "Mentions", hint: "", on: true },
    ]} saveLabel="Save" />);
    await user.click(screen.getByRole("switch", { name: "Mentions" }));
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByRole("status")).toHaveTextContent("Changes saved.");

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("switch", { name: "Mentions" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("can hide the danger zone", () => {
    const { rerender } = render(<SettingsPanel />);
    expect(screen.getByRole("button", { name: "Delete account…" })).toBeInTheDocument();
    rerender(<SettingsPanel showDangerZone={false} />);
    expect(screen.queryByRole("button", { name: "Delete account…" })).not.toBeInTheDocument();
  });
});
