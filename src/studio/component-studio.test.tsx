import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";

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
    const frame = screen.getByTitle("Animated Switch preview") as HTMLIFrameElement;
    const send = vi.spyOn(frame.contentWindow!, "postMessage");

    // The isolated preview announces itself; the studio answers with the config.
    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", {
          data: { type: "pui:ready", slug: "animated-switch" },
          origin: window.location.origin,
          source: frame.contentWindow,
        }),
      );
    });
    expect(send).toHaveBeenLastCalledWith(
      expect.objectContaining({ type: "pui:render", slug: "animated-switch" }),
      window.location.origin,
    );

    // Select-all then type: the label may never be empty (see next test).
    await user.tripleClick(screen.getByLabelText("Label"));
    await user.keyboard("Dark mode");

    expect(send).toHaveBeenLastCalledWith(
      expect.objectContaining({
        config: expect.objectContaining({ label: "Dark mode" }),
      }),
      window.location.origin,
    );
    expect(code()).toContain('label: "Dark mode",');
  });

  it("renders the preview in an isolated, sandboxed frame", async () => {
    const { user } = renderStudio();
    const frame = screen.getByTitle("Animated Switch preview");

    expect(frame).toHaveAttribute("src", "/preview/animated-switch");
    expect(frame).toHaveAttribute("sandbox", "allow-scripts allow-same-origin allow-forms");

    await user.click(screen.getByRole("button", { name: "Mobile 375" }));
    expect(frame.style.width).toBe("375px");

    await user.click(screen.getByRole("button", { name: "Full" }));
    expect(frame.style.width).toBe("100%");
  });

  describe("text fields", () => {
    it("lets a field be cleared and retyped, keeping the preview valid meanwhile", async () => {
      const { user, code } = renderStudio();
      const field = screen.getByLabelText("Label");

      await user.clear(field);

      expect(field).toHaveValue("");
      expect(field).toHaveAttribute("aria-invalid", "true");
      expect(field).toHaveAccessibleDescription(/can't be empty/);
      expect(code()).toContain('label: "Enable notifications",');

      await user.type(field, "Dark mode");

      expect(field).not.toHaveAttribute("aria-invalid");
      expect(screen.queryByText(/can't be empty/)).not.toBeInTheDocument();
      expect(code()).toContain('label: "Dark mode",');
    });

    it("explains a value that is too long", async () => {
      const { user, code } = renderStudio();
      const field = screen.getByLabelText("Label");

      await user.clear(field);
      await user.type(field, "x".repeat(61));

      expect(screen.getByText("Use at most 60 characters.")).toBeInTheDocument();
      expect(code()).toContain(`label: "${"x".repeat(60)}",`);
    });

    it("restores the last valid value on blur", async () => {
      const { user } = renderStudio();
      const field = screen.getByLabelText("Label");

      await user.clear(field);
      await user.tab();

      expect(field).toHaveValue("Enable notifications");
      expect(field).not.toHaveAttribute("aria-invalid");
    });

    it("restores the last valid value on Escape", async () => {
      const { user } = renderStudio();
      const field = screen.getByLabelText("Label");

      await user.clear(field);
      await user.keyboard("{Escape}");

      expect(field).toHaveValue("Enable notifications");
    });
  });

  describe("number fields", () => {
    it("accepts a value typed through an out-of-range intermediate", async () => {
      const { user, code } = renderStudio();
      const field = screen.getByLabelText("Size value");

      await user.clear(field);
      await user.type(field, "3");

      // 3 is below the 18px minimum: error shown, preview untouched.
      expect(field).toHaveAttribute("aria-invalid", "true");
      expect(field).toHaveAccessibleDescription("Minimum is 18px.");
      expect(code()).toContain("size: 28,");

      await user.type(field, "2");

      expect(field).not.toHaveAttribute("aria-invalid");
      expect(code()).toContain("size: 32,");
      expect(screen.getByLabelText("Size")).toHaveValue("32");
    });

    it("clamps to the range on blur", async () => {
      const { user, code } = renderStudio();
      const field = screen.getByLabelText("Size value");

      await user.clear(field);
      await user.type(field, "99");
      expect(screen.getByText("Maximum is 44px.")).toBeInTheDocument();

      await user.tab();

      expect(field).toHaveValue(44);
      expect(code()).toContain("size: 44,");
    });

    it("keeps exact in-range values the slider can't reach", async () => {
      const { user, code } = renderStudio();
      const field = screen.getByLabelText("Duration value");

      await user.clear(field);
      await user.type(field, "333");
      await user.tab();

      expect(field).toHaveValue(333);
      expect(code()).toContain("duration: 333,");
    });

    it("rounds a fractional value on blur when the schema needs whole numbers", async () => {
      const { user, code } = renderStudio();
      const field = screen.getByLabelText("Size value");

      await user.clear(field);
      await user.type(field, "32.5");
      expect(field).toHaveAccessibleDescription("Use a whole number.");

      await user.tab();

      expect(field).toHaveValue(33);
      expect(code()).toContain("size: 33,");
    });

    it("reverts an empty field on blur", async () => {
      const { user, code } = renderStudio();
      const field = screen.getByLabelText("Size value");

      await user.clear(field);
      expect(field).toHaveAccessibleDescription("Enter a number.");

      await user.tab();

      expect(field).toHaveValue(28);
      expect(code()).toContain("size: 28,");
    });

    it("follows the slider and presets", async () => {
      const { user } = renderStudio();
      const field = screen.getByLabelText("Duration value");

      await user.click(screen.getByRole("button", { name: "Mono" }));

      expect(field).toHaveValue(150);
    });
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
  describe("shareable links", () => {
    it("loads the configuration from the URL", () => {
      window.history.replaceState(null, "", "/components/animated-switch?label=Dark+mode&size=32");
      const { code } = renderStudio();

      expect(screen.getByLabelText("Label")).toHaveValue("Dark mode");
      expect(code()).toContain('label: "Dark mode",');
      expect(code()).toContain("size: 32,");
    });

    it("writes only changed values back to the URL", async () => {
      window.history.replaceState(null, "", "/components/animated-switch");
      const { user } = renderStudio();

      await user.click(screen.getByRole("button", { name: "Mono" }));

      const params = new URLSearchParams(window.location.search);
      expect(Object.fromEntries(params)).toEqual({
        onColor: "#18181B",
        easing: "linear",
        duration: "150",
      });
      expect(window.location.pathname).toBe("/components/animated-switch");

      await user.click(screen.getByRole("button", { name: "Reset all" }));
      expect(window.location.search).toBe("");
    });

    it("ignores invalid values and says which ones", () => {
      window.history.replaceState(null, "", "/components/animated-switch?label=Hello&size=999&onColor=red&utm_source=newsletter");
      const { code } = renderStudio();

      expect(code()).toContain('label: "Hello",');
      expect(code()).toContain("size: 28,");
      expect(screen.getByRole("status")).toHaveTextContent("size, onColor");
      // The bad values are dropped from the URL; unrelated params are not kept either.
      expect(window.location.search).toBe("?label=Hello");
    });

    it("ignores settings in another component's URL (in-app navigation)", () => {
      // Moving between studios, the address bar can still show the previous page.
      window.history.replaceState(null, "", "/components/glass-card?label=Leaked&size=40");
      const { code } = renderStudio();
      expect(code()).not.toContain("Leaked");
      expect(code()).not.toContain("size: 40,");
    });

    it("copies the current link", async () => {
      window.history.replaceState(null, "", "/components/animated-switch?size=40");
      const { user } = renderStudio();

      await user.click(screen.getByRole("button", { name: "Copy link" }));

      expect(screen.getByRole("button", { name: "Link copied" })).toBeInTheDocument();
      expect(await navigator.clipboard.readText()).toBe(window.location.href);
      expect(window.location.href).toContain("size=40");
    });
  });
});

describe("ComponentStudio fonts", () => {
  it("picks a preview font, keeps it in the URL and shows install steps", async () => {
    window.history.replaceState(null, "", "/components/animated-switch");
    const { user, code } = renderStudio();
    await user.selectOptions(screen.getByLabelText("Preview font"), "space-grotesk");
    expect(window.location.search).toContain("typeface=space-grotesk");

    // Changing a setting rewrites the URL but keeps the font.
    await user.clear(screen.getByLabelText("Label"));
    await user.type(screen.getByLabelText("Label"), "Hi");
    await user.tab();
    expect(window.location.search).toContain("typeface=space-grotesk");

    await user.click(screen.getByRole("button", { name: "Font" }));
    expect(code()).toContain('import { Space_Grotesk } from "next/font/google";');
    await user.click(screen.getByRole("button", { name: "Vite / React" }));
    expect(code()).toContain("npm install @fontsource-variable/space-grotesk");
  });

  it("adopts the font from a shared link", () => {
    window.history.replaceState(null, "", "/components/animated-switch?typeface=lora");
    renderStudio();
    expect(screen.getByLabelText("Preview font")).toHaveValue("lora");
  });

  it("explains the default when no font is picked", async () => {
    window.history.replaceState(null, "", "/components/animated-switch");
    const { user, code } = renderStudio();
    await user.click(screen.getByRole("button", { name: "Font" }));
    expect(code()).toContain("Components don't load fonts");
  });
});

describe("ComponentStudio preset groups", () => {
  it("shows one labelled row per preset group, each with its own selection", async () => {
    const { barChart } = await import("@/registry/components/bar-chart/registry");
    window.history.replaceState(null, "", "/components/bar-chart");
    const user = userEvent.setup();
    render(<ComponentStudio definition={barChart} source={componentSources["bar-chart"]} />);

    const data = screen.getByRole("group", { name: "Examples" });
    const theme = screen.getByRole("group", { name: "Theme" });
    expect(within(theme).getByRole("button", { name: "Light" })).toHaveAttribute("aria-pressed", "true");

    await user.click(within(theme).getByRole("button", { name: "Dark" }));
    await user.click(within(data).getByRole("button", { name: "Stacked" }));
    // The data preset didn't undo the theme, and both rows show their choice.
    expect(within(theme).getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");
    expect(within(data).getByRole("button", { name: "Stacked" })).toHaveAttribute("aria-pressed", "true");

    await user.click(within(theme).getByRole("button", { name: "Light" }));
    expect(within(theme).getByRole("button", { name: "Light" })).toHaveAttribute("aria-pressed", "true");
    expect(within(data).getByRole("button", { name: "Stacked" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("ComponentStudio presets take turns", () => {
  it("goes back to a default preset, and one per row is chosen", async () => {
    const { usageMeter } = await import("@/registry/components/usage-meter/registry");
    window.history.replaceState(null, "", "/components/usage-meter");
    const user = userEvent.setup();
    render(<ComponentStudio definition={usageMeter} source={componentSources["usage-meter"]} />);
    const row = screen.getByRole("group", { name: "Examples" });
    const pressed = () => within(row).getAllByRole("button", { pressed: true }).map((button) => button.textContent);

    expect(pressed()).toEqual(["Storage"]);
    await user.click(within(row).getByRole("button", { name: "Seats" }));
    expect(pressed()).toEqual(["Seats"]);
    await user.click(within(row).getByRole("button", { name: "Almost full" }));
    // Almost full is storage that's nearly used up, not seats.
    expect(pressed()).toEqual(["Almost full"]);
    await user.click(within(row).getByRole("button", { name: "Storage" }));
    expect(pressed()).toEqual(["Storage"]);
  });

  it("turns a chosen preset off when clicked again", async () => {
    const { magneticButton } = await import("@/registry/components/magnetic-button/registry");
    window.history.replaceState(null, "", "/components/magnetic-button");
    const user = userEvent.setup();
    render(<ComponentStudio definition={magneticButton} source={componentSources["magnetic-button"]} />);

    // Color looks and the pull strength are separate rows, so both can be on.
    const colors = screen.getByRole("group", { name: "Colors" });
    const style = screen.getByRole("group", { name: "Style" });
    await user.click(within(colors).getByRole("button", { name: "Lime" }));
    await user.click(within(style).getByRole("button", { name: "Strong pull" }));
    expect(within(colors).getByRole("button", { name: "Lime" })).toHaveAttribute("aria-pressed", "true");
    expect(within(style).getByRole("button", { name: "Strong pull" })).toHaveAttribute("aria-pressed", "true");

    await user.click(within(colors).getByRole("button", { name: "Lime" }));
    expect(within(colors).getByRole("button", { name: "Lime" })).toHaveAttribute("aria-pressed", "false");
    expect(within(style).getByRole("button", { name: "Strong pull" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("ComponentStudio brand kit", () => {
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
      this.removeAttribute("open");
    };
  });

  it("applies the kit to mapped settings, follows the dark preview, and restores on off", async () => {
    window.localStorage.clear();
    window.localStorage.setItem(
      "pui:brand-kit",
      JSON.stringify({
        enabled: false,
        kit: {
          light: { primary: "#0F766E", onPrimary: "#FFFFFF", surface: "#FFFFFF", text: "#111111", muted: "#555555", border: "#DDDDDD" },
          dark: { primary: "#5EEAD4", onPrimary: "#111111", surface: "#111111", text: "#FAFAFA", muted: "#AAAAAA", border: "#444444" },
          radius: 8,
        },
      }),
    );
    window.history.replaceState(null, "", "/components/animated-switch");
    const { user, code } = renderStudio();
    // The card at the top of Customize: on/off right there.
    expect(screen.getByRole("region", { name: "Brand kit" })).toBeInTheDocument();
    await user.click(screen.getByRole("switch", { name: "Apply brand kit" }));
    // animated-switch maps onColor → primary.
    expect(code()).toContain('onColor: "#0F766E"');
    expect(window.location.search).toContain("kit=");

    await user.click(within(screen.getByRole("group", { name: "Canvas" })).getByRole("button", { name: "Dark" }));
    expect(code()).toContain('onColor: "#5EEAD4"');

    await user.click(screen.getByRole("switch", { name: "Apply brand kit" }));
    expect(code()).toContain('onColor: "#6D28D9"');
    expect(window.location.search).not.toContain("kit=");
  });
});
