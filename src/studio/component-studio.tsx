"use client";

import { useState } from "react";

import type {
  ComponentConfig,
  ComponentDefinition,
  ComponentSource,
} from "@/registry/types";

import { CodePanel } from "./code-editor/code-panel";
import { ControlRenderer } from "./controls/control-renderer";
import { useComponentConfig } from "./hooks/use-component-config";

interface ComponentStudioProps<
  T extends ComponentConfig
> {
  definition: ComponentDefinition<T>;
  source: ComponentSource;
}

export function ComponentStudio<
  T extends ComponentConfig
>({
  definition,
  source,
}: ComponentStudioProps<T>) {
  const {
    config,
    updateConfig,
    applyPreset,
    resetProperty,
    resetConfig,
    isModified,
  } = useComponentConfig(definition);

  const [darkPreview, setDarkPreview] = useState(false);

  const Preview = definition.component;

  const groups = [
    ...new Set(
      definition.controls.map((control) => control.group)
    ),
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="min-w-0 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Live Preview
          </h2>

          <button
            type="button"
            aria-pressed={darkPreview}
            onClick={() => setDarkPreview(!darkPreview)}
            className="rounded-md border px-3 py-2 text-sm"
          >
            {darkPreview ? "Light Mode" : "Dark Mode"}
          </button>
        </div>

        <div
          className={`
            flex min-h-96 items-center justify-center
            rounded-xl border p-8
            ${
              darkPreview
                ? "bg-neutral-950 text-white"
                : "bg-neutral-50 text-neutral-900"
            }
          `}
        >
          <Preview {...config} />
        </div>

        <div className="space-y-3 rounded-xl border p-4">
          <h3 className="font-semibold">
            Component Information
          </h3>

          <p className="text-sm">
            Additional dependencies:{" "}
            {definition.dependencies.length}
          </p>

          <p className="text-sm">
            Styling: {definition.styling}
          </p>

          <p className="text-sm">
            Version: {definition.version}
          </p>
        </div>

        <CodePanel
          source={source}
          config={config}
          clientComponent={definition.clientComponent}
        />
      </section>

      <aside className="space-y-6 self-start rounded-xl border p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">
            Customize
          </h2>

          <button
            type="button"
            disabled={!isModified}
            onClick={resetConfig}
            className="text-sm underline disabled:opacity-40"
          >
            Reset All
          </button>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-medium">
            Presets
          </h3>

          <div className="flex flex-wrap gap-2">
            {definition.presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  applyPreset(preset.values)
                }
                className="rounded-md border px-3 py-1.5 text-xs"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        {groups.map((group) => (
          <div
            key={group}
            className="space-y-4 border-t pt-4"
          >
            <h3 className="text-sm font-semibold">
              {group}
            </h3>

            {definition.controls
              .filter((control) => control.group === group)
              .map((control) => (
                <ControlRenderer<T>
                  key={control.key}
                  control={control}
                  value={config[control.key]}
                  onChange={(value) =>
                    updateConfig(
                      control.key,
                      value as T[typeof control.key]
                    )
                  }
                  onReset={() =>
                    resetProperty(control.key)
                  }
                />
              ))}
          </div>
        ))}
      </aside>
    </div>
  );
}