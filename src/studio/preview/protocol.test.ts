import { describe, expect, it } from "vitest";

import {
  isHelloMessage,
  isPreviewMessage,
  isRenderMessage,
  isTrustedEvent,
} from "./protocol";

describe("isHelloMessage", () => {
  it("accepts a hello with a slug only", () => {
    expect(isHelloMessage({ type: "pui:hello", slug: "alert" })).toBe(true);
    expect(isHelloMessage({ type: "pui:hello" })).toBe(false);
    expect(isHelloMessage({ type: "pui:ready", slug: "alert" })).toBe(false);
  });
});

const render = {
  type: "pui:render",
  slug: "alert",
  config: { title: "Hi", size: 2, on: true },
  canvas: "light",
  replay: 0,
};

describe("isRenderMessage", () => {
  it("accepts a well-formed render message", () => {
    expect(isRenderMessage(render)).toBe(true);
  });

  it.each([
    ["null", null],
    ["a string", "pui:render"],
    ["wrong type", { ...render, type: "pui:ready" }],
    ["missing slug", { ...render, slug: undefined }],
    ["nested config values", { ...render, config: { a: { b: 1 } } }],
    ["array config", { ...render, config: ["x"] }],
    ["function in config", { ...render, config: { a: () => 1 } }],
    ["unknown canvas", { ...render, canvas: "sepia" }],
    ["non-finite replay", { ...render, replay: Infinity }],
  ])("rejects %s", (_name, data) => {
    expect(isRenderMessage(data)).toBe(false);
  });
});

describe("isPreviewMessage", () => {
  it("accepts ready, resize and rejected messages", () => {
    expect(isPreviewMessage({ type: "pui:ready", slug: "a" })).toBe(true);
    expect(isPreviewMessage({ type: "pui:resize", slug: "a", height: 500 })).toBe(true);
    expect(isPreviewMessage({ type: "pui:rejected", slug: "a" })).toBe(true);
  });

  it("rejects malformed messages", () => {
    expect(isPreviewMessage({ type: "pui:resize", slug: "a", height: -1 })).toBe(false);
    expect(isPreviewMessage({ type: "pui:resize", slug: "a", height: NaN })).toBe(false);
    expect(isPreviewMessage({ type: "pui:ready" })).toBe(false);
    expect(isPreviewMessage({ type: "something-else", slug: "a" })).toBe(false);
    expect(isPreviewMessage(undefined)).toBe(false);
  });
});

describe("isTrustedEvent", () => {
  const source = window;

  it("requires the expected source and our own origin", () => {
    const ok = new MessageEvent("message", { origin: window.location.origin, source });
    expect(isTrustedEvent(ok, source)).toBe(true);
  });

  it("rejects other origins", () => {
    const event = new MessageEvent("message", { origin: "https://evil.example", source });
    expect(isTrustedEvent(event, source)).toBe(false);
  });

  it("rejects other sources and a missing expected window", () => {
    const event = new MessageEvent("message", { origin: window.location.origin, source: null });
    expect(isTrustedEvent(event, source)).toBe(false);
    expect(isTrustedEvent(event, null)).toBe(false);
  });
});

describe("render message fonts", () => {
  const base = { type: "pui:render", slug: "x", config: {}, canvas: "light", replay: 0 };
  it("accepts no font, null or a short id", () => {
    expect(isRenderMessage(base)).toBe(true);
    expect(isRenderMessage({ ...base, font: null })).toBe(true);
    expect(isRenderMessage({ ...base, font: "inter" })).toBe(true);
  });
  it("rejects other types and long strings", () => {
    expect(isRenderMessage({ ...base, font: 1 })).toBe(false);
    expect(isRenderMessage({ ...base, font: "x".repeat(41) })).toBe(false);
  });
});

