import type {
  AnyComponentDefinition,
  ComponentConfig,
} from "@/registry/types";

/**
 * Build a config where every customizable value differs from its default,
 * so tests exercise real customization rather than the defaults.
 */
export function customizedConfig(
  definition: AnyComponentDefinition,
): ComponentConfig {
  const config: ComponentConfig = { ...definition.defaults };

  for (const control of definition.controls) {
    const current = config[control.key];

    switch (control.type) {
      case "slider":
      case "number":
        config[control.key] = current === control.max ? control.min : control.max;
        break;
      case "boolean":
        config[control.key] = !current;
        break;
      case "select":
        config[control.key] =
          control.options.find((option) => option.value !== current)?.value ??
          current;
        break;
      case "color":
        config[control.key] = current === "#123456" ? "#654321" : "#123456";
        break;
      case "text": {
        // Use the most hostile string the field's length limit allows.
        const candidates = [
          `Custom "${control.key}" \\ </script> \${x}`,
          `"\\</>\${x}`,
          "Custom",
        ];
        config[control.key] =
          candidates.find(
            (text) =>
              definition.schema.safeParse({
                ...definition.defaults,
                [control.key]: text,
              }).success,
          ) ?? current;
        break;
      }
    }
  }

  return config;
}
