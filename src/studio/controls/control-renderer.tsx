"use client";

import { useId } from "react";

import type {
  ComponentConfig,
  ComponentControl,
  ConfigValue,
} from "@/registry/types";

interface ControlRendererProps<
  T extends ComponentConfig
> {
  control: ComponentControl<T>;
  value: ConfigValue;
  onChange: (value: ConfigValue) => void;
  onReset: () => void;
}

export function ControlRenderer<
  T extends ComponentConfig
>({
  control,
  value,
  onChange,
  onReset,
}: ControlRendererProps<T>) {
  const id = useId();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-sm font-medium"
        >
          {control.label}
        </label>

        <button
          type="button"
          onClick={onReset}
          aria-label={`Reset ${control.label}`}
          className="text-xs text-neutral-500 hover:underline"
        >
          Reset
        </button>
      </div>

      {control.type === "color" && (
        <div className="flex items-center gap-3">
          <input
            id={id}
            type="color"
            value={String(value)}
            onChange={(e) => onChange(e.target.value)}
            className="h-9 w-12 cursor-pointer rounded border"
          />

          <span className="font-mono text-sm">
            {String(value).toUpperCase()}
          </span>
        </div>
      )}

      {control.type === "text" && (
        <input
          id={id}
          type="text"
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-md border bg-transparent px-3 py-2 text-sm"
        />
      )}

      {control.type === "slider" && (
        <div className="space-y-1">
          <input
            id={id}
            type="range"
            min={control.min}
            max={control.max}
            step={control.step}
            value={Number(value)}
            onChange={(e) =>
              onChange(Number(e.target.value))
            }
            className="w-full"
          />

          <div className="flex justify-between text-xs text-neutral-500">
            <span>
              {control.min}{control.unit}
            </span>

            <span className="font-mono">
              {Number(value)}{control.unit}
            </span>

            <span>
              {control.max}{control.unit}
            </span>
          </div>
        </div>
      )}

      {control.type === "number" && (
        <input
          id={id}
          type="number"
          min={control.min}
          max={control.max}
          step={control.step}
          value={Number(value)}
          onChange={(e) => {
            if (Number.isFinite(e.target.valueAsNumber)) {
              onChange(e.target.valueAsNumber);
            }
          }}
          className="w-full rounded-md border bg-transparent px-3 py-2"
        />
      )}

      {control.type === "boolean" && (
        <input
          id={id}
          type="checkbox"
          checked={Boolean(value)}
          onChange={(e) => onChange(e.target.checked)}
          className="h-4 w-4 cursor-pointer"
        />
      )}

      {control.type === "select" && (
        <select
          id={id}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-md border bg-transparent px-3 py-2"
        >
          {control.options.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>
      )}

      {control.description && (
        <p className="text-xs text-neutral-500">
          {control.description}
        </p>
      )}
    </div>
  );
}