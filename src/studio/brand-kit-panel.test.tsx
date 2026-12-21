import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { checkContrast } from "@/lib/contrast";

import { DEFAULT_KIT, type BrandKit } from "./brand-kit";
import { BrandKitBar, failingChecks, fixAll } from "./brand-kit-panel";
import { setBrandKit } from "./brand-kit-store";

// jsdom has no <dialog> methods.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});

afterEach(() => setBrandKit({ kit: DEFAULT_KIT, enabled: false }));

const lowContrast: BrandKit = {
  ...DEFAULT_KIT,
  light: { ...DEFAULT_KIT.light, primary: "#C4B5FD", text: "#A8A29E", muted: "#D6D3D1" },
};

async function openDialog(kit: BrandKit) {
  setBrandKit({ kit, enabled: true });
  const user = userEvent.setup();
  render(<BrandKitBar />);
  await user.click(screen.getByRole("button", { name: "Edit brand kit" }));
  return { user, dialog: within(screen.getByRole("dialog", { name: "Brand kit" })) };
}

describe("fixAll", () => {
  it("makes every check pass while staying close to the original colors", () => {
    expect(failingChecks(lowContrast.light).length).toBeGreaterThan(1);
    const fixed = fixAll(lowContrast.light);
    expect(failingChecks(fixed)).toEqual([]);
    expect(fixed.surface).toBe(lowContrast.light.surface);
    expect(checkContrast(fixed.onPrimary, fixed.primary).aa).toBe(true);
  });

  it("leaves a passing kit alone", () => {
    expect(fixAll(DEFAULT_KIT.light)).toEqual(DEFAULT_KIT.light);
  });
});

describe("BrandKitDialog", () => {
  it("fixes one failing check and says what changed", async () => {
    const { user, dialog } = await openDialog(lowContrast);
    await user.click(dialog.getByRole("button", { name: /^Fix Text: change text to #/ }));
    expect(dialog.queryByRole("button", { name: /^Fix Text:/ })).not.toBeInTheDocument();
    expect(dialog.getByText(/Text fixed: text is now #[0-9A-F]{6} \(4\.\d\d:1\)\./)).toBeInTheDocument();
  });

  it("fixes everything at once", async () => {
    const { user, dialog } = await openDialog(lowContrast);
    await user.click(dialog.getByRole("button", { name: /^Fix all/ }));
    expect(dialog.queryByRole("button", { name: /^Fix/ })).not.toBeInTheDocument();
    expect(dialog.getByText(/Fixed \d contrast checks in light mode\./)).toBeInTheDocument();
  });

  it("resets to the defaults, and the reset can be undone", async () => {
    const { user, dialog } = await openDialog(lowContrast);
    await user.click(dialog.getByRole("button", { name: "Reset to defaults" }));
    expect(dialog.getByRole("button", { name: "Reset to defaults" })).toBeDisabled();
    expect(dialog.getByLabelText("Primary")).toHaveValue(DEFAULT_KIT.light.primary.toLowerCase());

    await user.click(dialog.getByRole("button", { name: "Undo reset" }));
    expect(dialog.getByLabelText("Primary")).toHaveValue(lowContrast.light.primary.toLowerCase());
  });

  it("resets a single color", async () => {
    const { user, dialog } = await openDialog(lowContrast);
    await user.click(dialog.getByRole("button", { name: `Reset Muted text to ${DEFAULT_KIT.light.muted}` }));
    expect(dialog.getByLabelText("Muted text")).toHaveValue(DEFAULT_KIT.light.muted.toLowerCase());
  });

  it("points out issues in the other mode", async () => {
    const { user, dialog } = await openDialog({ ...DEFAULT_KIT, dark: { ...DEFAULT_KIT.dark, muted: "#44403C" } });
    expect(dialog.getByText(/Dark mode has 1 contrast issue\./)).toBeInTheDocument();
    await user.click(dialog.getByRole("button", { name: "Check dark mode" }));
    expect(dialog.getByRole("button", { name: /^Fix Muted text/ })).toBeInTheDocument();
  });
});
