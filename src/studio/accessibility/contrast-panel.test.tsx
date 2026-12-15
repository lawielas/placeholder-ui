import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { contrastRatio } from "@/lib/contrast";
import { navbar } from "@/registry/components/navbar/registry";
import { componentSources } from "@/registry/sources.generated";
import { ComponentStudio } from "@/studio/component-studio";

function renderNavbarStudio() {
  const user = userEvent.setup();
  render(<ComponentStudio definition={navbar} source={componentSources.navbar} />);
  const panel = () => within(screen.getByRole("group", { name: "Contrast" }));
  return { user, panel };
}

describe("Contrast panel", () => {
  it("shows every applicable pair passing for the defaults", () => {
    const { panel } = renderNavbarStudio();

    expect(panel().getByText("All pass AA")).toBeInTheDocument();
    expect(panel().getByText("Brand")).toBeInTheDocument();
    expect(panel().getByText("Links")).toBeInTheDocument();
    expect(panel().getByText("Button text")).toBeInTheDocument();
  });

  it("drops pairs whose condition is not met", async () => {
    const { user, panel } = renderNavbarStudio();

    await user.click(screen.getByLabelText("Show Button"));

    expect(panel().queryByText("Button text")).not.toBeInTheDocument();
  });

  it("flags a failing pair and fixes it in one click", async () => {
    window.history.replaceState(null, "", "/components/navbar?mutedColor=%23D6D3D1");
    const { user, panel } = renderNavbarStudio();

    expect(panel().getByText("1 below AA")).toBeInTheDocument();
    const fix = panel().getByRole("button", { name: /^Fix Links: use #[0-9A-F]{6}$/ });
    const suggested = fix.getAttribute("aria-label")!.match(/#[0-9A-F]{6}/)![0];

    await user.click(fix);

    expect(panel().getByText("All pass AA")).toBeInTheDocument();
    expect(contrastRatio(suggested, navbar.defaults.backgroundColor)).toBeGreaterThanOrEqual(4.5);
    expect(new URLSearchParams(window.location.search).get("mutedColor")).toBe(suggested);
  });

  it("explains each pair in a hint linked to its chip", () => {
    const { panel } = renderNavbarStudio();
    const chip = panel().getByRole("button", { name: /Links, passes AA$/ });

    expect(chip).toHaveAccessibleDescription(/Links .*Normal text\. Passes AA/);
    expect(chip).toHaveAccessibleDescription(/Needs 4\.5:1 for AA and 7:1 for AAA/);
  });

  it("suggests a passing color in the hint of a failing pair", () => {
    window.history.replaceState(null, "", "/components/navbar?mutedColor=%23D6D3D1");
    const { panel } = renderNavbarStudio();
    const chip = panel().getByRole("button", { name: /Links, fails AA$/ });

    expect(chip).toHaveAccessibleDescription(/Fails AA/);
    expect(chip).toHaveAccessibleDescription(/Suggested: #[0-9A-F]{6}/);
  });

  it("sits in the pinned header, above the controls", () => {
    const { panel } = renderNavbarStudio();
    const contrast = screen.getByRole("group", { name: "Contrast" });
    const header = contrast.closest(".sticky");

    expect(header).toContainElement(screen.getByRole("heading", { name: "Customize" }));
    expect(
      contrast.compareDocumentPosition(screen.getByLabelText("Brand", { exact: true })) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(panel().getByText("All pass AA")).toBeInTheDocument();
  });
});
