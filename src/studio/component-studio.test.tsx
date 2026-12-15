import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { animatedSwitch } from "@/registry/components/animated-switch/registry";
import { componentSources } from "@/registry/sources.generated";

import { ComponentStudio } from "./component-studio";

function renderStudio() {
  const user = userEvent.setup();
  render(
    <ComponentStudio
      definition={animatedSwitch}
      source={componentSources["animated-switch"]}
    />,
  );
  const code = () =>
    within(screen.getByRole("region", { name: "Code" })).getByRole("code")
      .textContent ?? "";
  return { user, code };
}

describe("ComponentStudio", () => {
  it("renders a control for every visible setting", () => {
    renderStudio();

    expect(screen.getByLabelText("Label")).toHaveValue("Enable notifications");
    expect(screen.getByLabelText("Duration")).toBeInTheDocument();
    expect(screen.getByLabelText("Easing")).toBeInTheDocument();
  });

  it("hides controls whose visibleWhen condition is not met", async () => {
    const { user } = renderStudio();

    await user.click(screen.getByLabelText("Animate"));

    expect(screen.queryByLabelText("Duration")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Easing")).not.toBeInTheDocument();

    await user.click(screen.getByLabelText("Animate"));
    expect(screen.getByLabelText("Duration")).toBeInTheDocument();
  });

  it("updates the preview and exported code as settings change", async () => {
    const { user, code } = renderStudio();

    // Select-all then type: the label may never be empty (see next test).
    await user.tripleClick(screen.getByLabelText("Label"));
    await user.keyboard("Dark mode");

    expect(screen.getByRole("switch", { name: "Dark mode" })).toBeInTheDocument();
    expect(code()).toContain('label: "Dark mode",');
  });

  it("rejects values the schema does not allow", async () => {
    const { user, code } = renderStudio();

    // The label must not be empty, so clearing it keeps the last valid value.
    await user.clear(screen.getByLabelText("Label"));

    expect(screen.getByLabelText("Label")).toHaveValue("Enable notifications");
    expect(code()).toContain('label: "Enable notifications",');
  });

  it("applies presets and marks the active one", async () => {
    const { user, code } = renderStudio();
    const mono = screen.getByRole("button", { name: "Mono" });

    await user.click(mono);

    expect(mono).toHaveAttribute("aria-pressed", "true");
    expect(code()).toContain('onColor: "#18181B",');
    expect(code()).toContain('easing: "linear",');
  });

  it("resets a single value and everything", async () => {
    const { user, code } = renderStudio();
    const resetAll = screen.getByRole("button", { name: "Reset all" });
    expect(resetAll).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Mono" }));
    await user.click(screen.getByRole("button", { name: "Reset Easing" }));
    expect(code()).toContain('easing: "spring",');
    expect(code()).toContain('onColor: "#18181B",');

    await user.click(resetAll);
    expect(code()).toContain('onColor: "#6D28D9",');
    expect(resetAll).toBeDisabled();
  });

  it("switches between TSX, JSX and usage code", async () => {
    const { user, code } = renderStudio();
    expect(code()).toContain("export type AnimatedSwitchConfig");

    await user.click(screen.getByRole("button", { name: "JSX" }));
    expect(code()).not.toContain("export type");
    expect(code()).toContain("export function AnimatedSwitch");

    await user.click(screen.getByRole("button", { name: "Usage" }));
    expect(code()).toContain('import { AnimatedSwitch } from "./animated-switch";');
  });

  it("copies exactly the displayed code", async () => {
    const { user, code } = renderStudio();

    await user.click(screen.getByRole("button", { name: "Copy code" }));

    expect(screen.getByRole("button", { name: "Copied!" })).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe(code());
  });
});
