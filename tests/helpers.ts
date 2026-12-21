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
      case "icon":
        config[control.key] = "M4 4h16v16H4Z";
        break;
      case "image":
        // A 1×1 PNG.
        config[control.key] = TINY_PNG;
        break;
      case "list": {
        // Reorder, add a row, and put a hostile string in the first text field.
        const rows = [...(current as unknown[])].reverse();
        if (rows.length < control.max) rows.push(structuredClone(control.newItem));
        const textField = control.fields?.find((field) => field.type === "text" || field.type === "textarea");
        const hostile = `"\\</script>\${x}`;
        const withHostile = rows.map((row, index) =>
          index !== 0
            ? row
            : textField
              ? { ...(row as object), [textField.key]: hostile }
              : typeof row === "string"
                ? hostile
                : row,
        );
        const accepts = (value: unknown) => definition.schema.safeParse({ ...definition.defaults, [control.key]: value }).success;
        config[control.key] = (accepts(withHostile) ? withHostile : accepts(rows) ? rows : current) as ComponentConfig[string];
        break;
      }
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

/** A valid 1×1 transparent PNG as a data URL. */
export const TINY_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
