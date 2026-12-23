import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PreviewRuntime } from "./preview-runtime";

/**
 * In jsdom the test window is its own parent, which the runtime treats as
 * "opened directly". Give it a fake parent so it behaves as if embedded.
 */
const parent = { postMessage: vi.fn() };

beforeEach(() => {
  parent.postMessage.mockClear();
  vi.spyOn(window, "parent", "get").mockReturnValue(parent as unknown as Window);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function send(data: unknown, overrides: Partial<MessageEventInit> = {}) {
  act(() => {
    window.dispatchEvent(
      new MessageEvent("message", {
        data,
        origin: window.location.origin,
        source: parent as unknown as Window,
        ...overrides,
      }),
    );
  });
}

const renderMessage = (config: Record<string, unknown>, extra = {}) => ({
  type: "pui:render",
  slug: "progress-bar",
  config,
  canvas: "light",
  replay: 0,
  ...extra,
});

describe("PreviewRuntime", () => {
  it("renders the component's defaults and announces it is ready", () => {
    render(<PreviewRuntime slug="progress-bar" />);

    expect(screen.getByRole("progressbar", { name: "Uploading files" })).toBeInTheDocument();
    expect(parent.postMessage).toHaveBeenCalledWith(
      { type: "pui:ready", slug: "progress-bar" },
      window.location.origin,
    );
  });

  it("applies a valid configuration from the studio", async () => {
    const { progressBar } = await import("@/registry/components/progress-bar/registry");
    render(<PreviewRuntime slug="progress-bar" />);

    send(renderMessage({ ...progressBar.defaults, label: "Syncing", value: 90 }, { canvas: "dark" }));

    const bar = screen.getByRole("progressbar", { name: "Syncing" });
    expect(bar).toHaveAttribute("aria-valuenow", "90");
    expect(document.querySelector("[data-canvas]")).toHaveAttribute("data-canvas", "dark");
  });

  it("rejects configurations that fail the schema", async () => {
    const { progressBar } = await import("@/registry/components/progress-bar/registry");
    render(<PreviewRuntime slug="progress-bar" />);

    send(renderMessage({ ...progressBar.defaults, value: 5000 }));

    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "64");
    expect(parent.postMessage).toHaveBeenCalledWith(
      { type: "pui:rejected", slug: "progress-bar" },
      window.location.origin,
    );
  });

  it("ignores messages from other origins, other windows or other slugs", async () => {
    const { progressBar } = await import("@/registry/components/progress-bar/registry");
    render(<PreviewRuntime slug="progress-bar" />);
    const config = { ...progressBar.defaults, label: "Hijacked" };

    send(renderMessage(config), { origin: "https://evil.example" });
    send(renderMessage(config), { source: window });
    send(renderMessage(config, { slug: "alert" }));

    expect(screen.getByRole("progressbar", { name: "Uploading files" })).toBeInTheDocument();
  });

  it("answers the studio's hello, so a late studio still gets a handshake", () => {
    render(<PreviewRuntime slug="progress-bar" />);
    parent.postMessage.mockClear();

    send({ type: "pui:hello", slug: "progress-bar" });

    expect(parent.postMessage).toHaveBeenCalledWith(
      { type: "pui:ready", slug: "progress-bar" },
      window.location.origin,
    );
  });

  it("ignores hellos from other origins or for other components", () => {
    render(<PreviewRuntime slug="progress-bar" />);
    parent.postMessage.mockClear();

    send({ type: "pui:hello", slug: "progress-bar" }, { origin: "https://evil.example" });
    send({ type: "pui:hello", slug: "alert" });

    expect(parent.postMessage).not.toHaveBeenCalled();
  });

  it("renders nothing for an unknown slug", () => {
    const { container } = render(<PreviewRuntime slug="not-a-component" />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("preview fonts", () => {
  it("applies a listed font from our own site, never Google", async () => {
    const { progressBar } = await import("@/registry/components/progress-bar/registry");
    const { container } = render(<PreviewRuntime slug="progress-bar" />);
    send(renderMessage(progressBar.defaults, { font: "fraunces" }));

    const main = container.querySelector("main")!;
    expect(main).toHaveAttribute("data-font", "fraunces");
    expect(main.style.fontFamily).toContain("Fraunces");
    expect(main.style.fontFamily).toContain("serif");
    expect(document.head.querySelector('link[href*="googleapis"]')).toBeNull();
  });

  it("puts the brand kit's heading font on headings", async () => {
    const { progressBar } = await import("@/registry/components/progress-bar/registry");
    const { container } = render(<PreviewRuntime slug="progress-bar" />);
    send(renderMessage(progressBar.defaults, { font: "work-sans", headingFont: "playfair-display" }));

    const main = container.querySelector("main")!;
    expect(main).toHaveAttribute("data-heading-font", "playfair-display");
    expect(main.style.getPropertyValue("--pui-heading-font")).toContain("Playfair Display");
    expect(main.style.fontFamily).toContain("Work Sans");
  });

  it("makes a monospace pick the code font too", async () => {
    const { progressBar } = await import("@/registry/components/progress-bar/registry");
    const { container, rerender } = render(<PreviewRuntime slug="progress-bar" />);
    send(renderMessage(progressBar.defaults, { font: "jetbrains-mono" }));
    expect(container.querySelector("main")!.style.getPropertyValue("--font-mono")).toContain("JetBrains Mono");

    send(renderMessage(progressBar.defaults, { font: "inter", replay: 1 }));
    rerender(<PreviewRuntime slug="progress-bar" />);
    expect(container.querySelector("main")!.style.getPropertyValue("--font-mono")).toBe("");
  });

  it("ignores unknown fonts and uses the app font", async () => {
    const { progressBar } = await import("@/registry/components/progress-bar/registry");
    const { container } = render(<PreviewRuntime slug="progress-bar" />);
    send(renderMessage(progressBar.defaults, { font: "evil" }));
    expect(container.querySelector("main")).not.toHaveAttribute("data-font");
  });
});

