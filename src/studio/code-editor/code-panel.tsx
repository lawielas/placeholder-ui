"use client";

import { useEffect, useMemo, useState } from "react";

import type { ComponentConfig, ComponentSource } from "@/registry/types";

import {
  generateComponentCode,
  generateUsageCode,
  type ExportLanguage,
} from "../code-generator/generate-code";
import { Segmented } from "../toolbar/segmented";

type CodeView = "component" | "usage";
type CopyStatus = "idle" | "copied" | "failed";

interface CodePanelProps {
  source: ComponentSource;
  config: ComponentConfig;
  clientComponent: boolean;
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
    <section
      aria-label="Code"
      className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 text-neutral-200 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Segmented
            tone="dark"
            label="Code view"
            value={view}
            onChange={setView}
            options={[
              { value: "component", label: "Component" },
              { value: "usage", label: "Usage" },
            ]}
          />
          <Segmented
            tone="dark"
            label="Language"
            value={language}
            onChange={setLanguage}
            options={[
              { value: "tsx", label: "TSX" },
              { value: "jsx", label: "JSX" },
            ]}
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden font-mono text-xs text-neutral-400 sm:inline">
            {fileName}
          </span>
          <button
            type="button"
            onClick={download}
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-neutral-100"
          >
            Download
          </button>
          <button
            type="button"
            onClick={copy}
            className="min-w-24 rounded-lg bg-white px-3 py-1 text-xs font-semibold text-neutral-900 transition-colors hover:bg-neutral-200"
          >
            {copyStatus === "copied"
              ? "Copied!"
              : copyStatus === "failed"
                ? "Copy failed"
                : "Copy code"}
          </button>
        </div>
      </div>

      {/* Focusable so keyboard users can scroll long code. */}
      <pre
        tabIndex={0}
        aria-label={`${fileName} source`}
        className="max-h-[32rem] overflow-auto p-5 font-mono text-[13px] leading-relaxed focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-violet-400"
      >
        <code>{code}</code>
      </pre>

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
