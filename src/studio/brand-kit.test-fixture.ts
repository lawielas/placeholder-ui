import type { AnyComponentDefinition } from "@/registry/types";

/** A minimal definition with brand mappings, for the brand kit tests. */
export const bar = {
  brand: { backgroundColor: "primary", textColor: "onPrimary", borderRadius: "radius" },
  controls: [{ key: "borderRadius", type: "slider", min: 0, max: 20, step: 1, label: "Radius", group: "Shape" }],
  defaults: {},
} as unknown as AnyComponentDefinition;
