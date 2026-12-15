import { describe, expect, it } from "vitest";

import { animatedSwitch } from "@/registry/components/animated-switch/registry";

import { decodeConfig, encodeConfig } from "./url-state";

const defaults = animatedSwitch.defaults;

describe("encodeConfig", () => {
  it("is empty when nothing changed", () => {
    expect(encodeConfig(defaults, defaults)).toBe("");
  });

  it("writes only changed values, readably", () => {
    const search = encodeConfig(defaults, {
      ...defaults,
      label: "Dark mode & more",
      size: 32,
      animate: false,
    });

    expect(search).toBe("label=Dark+mode+%26+more&size=32&animate=false");
  });

  it("ignores keys that are not part of the component", () => {
    expect(encodeConfig(defaults, { ...defaults, extra: "x" })).toBe("");
  });
});

describe("decodeConfig", () => {
  it("round-trips an encoded configuration", () => {
    const config = { ...defaults, label: "Wi-Fi", size: 40, easing: "linear" as const, showLabel: false };
    const { config: decoded, rejected } = decodeConfig(animatedSwitch, encodeConfig(defaults, config));

    expect(decoded).toEqual(config);
    expect(rejected).toEqual([]);
  });

  it("returns defaults for an empty query", () => {
    expect(decodeConfig(animatedSwitch, "").config).toEqual(defaults);
  });

  it("coerces numbers and booleans from text", () => {
    const { config } = decodeConfig(animatedSwitch, "?size=30&animate=false&defaultChecked=true");

    expect(config.size).toBe(30);
    expect(config.animate).toBe(false);
    expect(config.defaultChecked).toBe(true);
  });

  it("rejects invalid values one by one and keeps the valid ones", () => {
    const { config, applied, rejected } = decodeConfig(
      animatedSwitch,
      "label=Hello&size=999&animate=maybe&easing=bounce&onColor=red&duration=abc",
    );

    expect(config.label).toBe("Hello");
    expect(config.size).toBe(defaults.size);
    expect(applied).toEqual(["label"]);
    expect(rejected).toEqual(["size", "animate", "easing", "onColor", "duration"]);
  });

  it("ignores unknown and prototype keys", () => {
    const { config, applied } = decodeConfig(
      animatedSwitch,
      "utm_source=x&__proto__=y&constructor=z&toString=w",
    );

    expect(config).toEqual(defaults);
    expect(applied).toEqual([]);
    expect(Object.getPrototypeOf(config)).toBe(Object.prototype);
  });

  it("treats hostile text as plain data", () => {
    const label = `"><script>alert(1)</script>`;
    const { config } = decodeConfig(animatedSwitch, new URLSearchParams({ label }).toString());
    expect(config.label).toBe(label);
  });
});
