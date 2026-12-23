import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PreviewFrame } from "./preview-frame";

function setup() {
  render(
    <PreviewFrame
      slug="alert"
      title="Alert preview"
      config={{ title: "Hi" }}
      canvas="light"
      replay={0}
      viewport="full"
    />,
  );
  const frame = screen.getByTitle("Alert preview") as HTMLIFrameElement;
  const send = vi.spyOn(frame.contentWindow!, "postMessage");

  const receive = (data: unknown, overrides: Partial<MessageEventInit> = {}) =>
    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", {
          data,
          origin: window.location.origin,
          source: frame.contentWindow,
          ...overrides,
        }),
      );
    });

  return { frame, send, receive };
}

describe("PreviewFrame", () => {
  it("says hello on mount and sends no config before the preview is ready", () => {
    // The spy is attached after mount, so check the hello via a fresh frame load.
    const { frame, send } = setup();
    expect(send).not.toHaveBeenCalled();

    frame.dispatchEvent(new Event("load"));
    expect(send).toHaveBeenCalledWith(
      { type: "pui:hello", slug: "alert" },
      window.location.origin,
    );
    expect(send).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: "pui:render" }),
      expect.anything(),
    );
  });

  it("answers a trusted handshake with the configuration", () => {
    const { frame, send, receive } = setup();
    expect(frame).not.toHaveAttribute("data-ready");

    receive({ type: "pui:ready", slug: "alert" });
    expect(frame).toHaveAttribute("data-ready", "true");

    expect(send).toHaveBeenCalledWith(
      { type: "pui:render", slug: "alert", config: { title: "Hi" }, canvas: "light", replay: 0, font: null, headingFont: null },
      window.location.origin,
    );
  });

  it("ignores handshakes from other origins, windows or slugs", () => {
    const { send, receive } = setup();

    receive({ type: "pui:ready", slug: "alert" }, { origin: "https://evil.example" });
    receive({ type: "pui:ready", slug: "alert" }, { source: window });
    receive({ type: "pui:ready", slug: "tabs" });

    expect(send).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: "pui:render" }),
      expect.anything(),
    );
  });

  it("grows to the reported content height, never below the minimum", () => {
    const { frame, receive } = setup();

    receive({ type: "pui:resize", slug: "alert", height: 720 });
    expect(frame.style.height).toBe("720px");

    receive({ type: "pui:resize", slug: "alert", height: 100 });
    expect(frame.style.height).toBe("416px");
  });

  it("tells the user when the preview rejects a configuration", () => {
    const { receive } = setup();

    receive({ type: "pui:rejected", slug: "alert" });

    expect(screen.getByRole("status")).toHaveTextContent("rejected");
  });
});
