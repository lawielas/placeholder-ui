"use client";

import { useId } from "react";

import type {
  ComponentConfig,
  ComponentControl,
  ConfigValue,
} from "@/registry/types";

import { NumberField, TextField } from "./draft-fields";
import { IconPicker } from "./icon-picker";
import { ImageUpload } from "./image-upload";
import { ListControl, type ListIssue } from "./list-control";

interface ControlRendererProps<T extends ComponentConfig> {
  control: ComponentControl<T>;
  value: ConfigValue;
  isModified: boolean;
  onChange: (value: ConfigValue) => void;
  onReset: () => void;
  /** Returns a readable error for an invalid candidate value, or null. */
  validate: (value: ConfigValue) => string | null;
  /** Every problem in a candidate list value (list controls only). */
  listIssues?: (value: ConfigValue) => ListIssue[];
  /** The whole config, for list fields that follow other settings. */
  allValues?: Record<string, ConfigValue>;
}

const fieldClass =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink shadow-xs transition-colors hover:border-line-strong focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent/20";

export function ControlRenderer<T extends ComponentConfig>({
  control,
  value,
  isModified,
  onChange,
  onReset,
  validate,
  listIssues,
  allValues = {},
}: ControlRendererProps<T>) {
  const id = useId();
  const descriptionId = `${id}-description`;
  const describedBy = control.description ? descriptionId : undefined;

  const label =
    control.type === "list" ? (
      <span id={id} className="text-sm font-medium text-ink-soft">
        {control.label}
      </span>
    ) : (
      <label htmlFor={id} className="text-sm font-medium text-ink-soft">
        {control.label}
      </label>
    );

  const reset = isModified && (
    <button
      type="button"
      onClick={onReset}
      aria-label={`Reset ${control.label}`}
      className="rounded text-xs font-medium text-accent hover:underline"
    >
      Reset
    </button>
  );

  if (control.type === "boolean") {
    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <input
              id={id}
              type="checkbox"
              checked={Boolean(value)}
              aria-describedby={describedBy}
              onChange={(e) => onChange(e.target.checked)}
              className="size-4 cursor-pointer rounded accent-accent"
            />
            {label}
          </div>
          {reset}
        </div>
        {control.description && (
          <p id={descriptionId} className="text-xs text-muted">
            {control.description}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        {label}
        <div className="flex items-center gap-2">
          {reset}
          {control.type === "slider" && (
            <NumberField
              compact
              id={`${id}-value`}
              label={`${control.label} value`}
              value={Number(value)}
              min={control.min}
              max={control.max}
              step={control.step}
              unit={control.unit}
              validate={validate}
              onCommit={onChange}
            />
          )}
        </div>
      </div>

      {control.type === "color" && (
        <div className="flex items-center gap-2 rounded-lg border border-line bg-surface p-1.5 shadow-xs">
          <input
            id={id}
            type="color"
            value={String(value)}
            aria-describedby={describedBy}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="h-7 w-9 cursor-pointer rounded-md border-0 bg-transparent p-0 [&::-webkit-color-swatch]:rounded-md [&::-webkit-color-swatch]:border-line [&::-webkit-color-swatch-wrapper]:p-0"
          />
          <span className="font-mono text-xs text-ink-soft">
            {String(value).toUpperCase()}
          </span>
        </div>
      )}

      {control.type === "list" && (
        <ListControl
          id={id}
          label={control.label}
          itemLabel={control.itemLabel}
          min={control.min}
          max={control.max}
          fields={control.fields}
          newItem={control.newItem}
          value={value as (string | Record<string, never>)[]}
          descriptionId={describedBy}
          allValues={allValues}
          issues={(next) => listIssues?.(next as ConfigValue) ?? []}
          onCommit={(next) => onChange(next as ConfigValue)}
        />
      )}

      {control.type === "icon" && (
        <IconPicker
          id={id}
          value={String(value)}
          label={control.label}
          describedBy={describedBy}
          onChange={onChange}
        />
      )}

      {control.type === "image" && (
        <ImageUpload
          id={id}
          value={String(value)}
          label={control.label}
          accept={control.accept}
          maxBytes={control.maxBytes}
          describedBy={describedBy}
          onChange={onChange}
        />
      )}

      {control.type === "text" && (
        <TextField
          id={id}
          value={String(value)}
          multiline={control.multiline}
          descriptionId={describedBy}
          validate={validate}
          onCommit={onChange}
        />
      )}

      {control.type === "slider" && (
        <input
          id={id}
          type="range"
          min={control.min}
          max={control.max}
          step={control.step}
          value={Number(value)}
          aria-describedby={describedBy}
          aria-valuetext={`${Number(value)}${control.unit ?? ""}`}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full cursor-pointer accent-accent"
        />
      )}

      {control.type === "number" && (
        <NumberField
          id={id}
          value={Number(value)}
          min={control.min}
          max={control.max}
          step={control.step}
          unit={control.unit}
          descriptionId={describedBy}
          validate={validate}
          onCommit={onChange}
        />
      )}

      {control.type === "select" && (
        <select
          id={id}
          value={String(value)}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
          className={`${fieldClass} cursor-pointer`}
        >
          {control.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}

      {control.description && (
        <p id={descriptionId} className="text-xs text-muted">
          {control.description}
        </p>
      )}
    </div>
  );
}
