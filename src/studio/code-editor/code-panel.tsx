"use client";

import { useEffect, useMemo, useState } from "react";

import type { ComponentConfig, ComponentSource } from "@/registry/types";

import {
  generateComponentCode,
  generateUsageCode,
  type ExportLanguage,
} from "../code-generator/generate-code";

type CodeView = "component" | "usage";
type CopyStatus = "idle" | "copied" | "failed";

interface CodePanelProps {
  source: ComponentSource;
  config: ComponentConfig;
  clientComponent: boolean;
}

interface SegmentedProps<V extends string> {
  label: string;
  value: V;
  options: { value: V; label: string }[];
  onChange: (value: V) => void;
}

function Segmented<V extends string>({
  label,
  value,
  options,
  onChange,
}: SegmentedProps<V>) {
  return (
    <div role="group" aria-label={label} className="flex rounded-md border p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className="rounded px-3 py-1 text-xs font-medium aria-pressed:bg-neutral-900 aria-pressed:text-white"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function CodePanel({ source, config, clientComponent }: CodePanelProps) {
  const [view, setView] = useState<CodeView>("component");
  const [language, setLanguage] = useState<ExportLanguage>("tsx");
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");

  const code = useMemo(
    () =>
      view === "component"
        ? generateComponentCode(source[language], config, { clientComponent })
        : generateUsageCode(source),
    [view, language, source, config, clientComponent],
  );

  const fileName =
    view === "component"
      ? `${source.fileName}.${language}`
      : `example.${language}`;

  useEffect(() => {
    if (copyStatus === "idle") return;
    const timeout = setTimeout(() => setCopyStatus("idle"), 2000);
    return () => clearTimeout(timeout);
  }, [copyStatus]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([code], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Code</h2>

        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label="Code view"
            value={view}
            onChange={setView}
            options={[
              { value: "component", label: "Component" },
              { value: "usage", label: "Usage" },
            ]}
          />
          <Segmented
            label="Language"
            value={language}
            onChange={setLanguage}
            options={[
              { value: "tsx", label: "TSX" },
              { value: "jsx", label: "JSX" },
            ]}
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-neutral-950 text-neutral-200">
        <div className="flex items-center justify-between gap-2 border-b border-neutral-800 px-4 py-2">
          <span className="font-mono text-xs text-neutral-400">{fileName}</span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={download}
              className="rounded-md px-2 py-1 text-xs hover:bg-neutral-800"
            >
              Download
            </button>
            <button
              type="button"
              onClick={copy}
              className="rounded-md bg-white px-3 py-1 text-xs font-medium text-neutral-900 hover:bg-neutral-200"
            >
              {copyStatus === "copied"
                ? "Copied!"
                : copyStatus === "failed"
                  ? "Copy failed"
                  : "Copy code"}
            </button>
          </div>
        </div>

        <pre className="max-h-[32rem] overflow-auto p-4 text-sm leading-relaxed">
          <code>{code}</code>
        </pre>
      </div>

      <p aria-live="polite" className="sr-only">
        {copyStatus === "copied"
          ? "Code copied to clipboard"
          : copyStatus === "failed"
            ? "Could not copy code"
            : ""}
      </p>
    </section>
  );
}
