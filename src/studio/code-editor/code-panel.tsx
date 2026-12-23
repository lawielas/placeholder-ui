"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { FONT_SETUPS, fontInstallCode, getFont, pairInstallCode, type FontSetup } from "@/config/fonts";
import { installCommand, PACKAGE_RUNNERS, type PackageRunner } from "@/lib/install-command";
import { encodeConfig } from "@/lib/url-state";
import type { ComponentConfig, ComponentSource } from "@/registry/types";

import {
  generateComponentCode,
  generateUsageCode,
  type ExportLanguage,
} from "../code-generator/generate-code";
import { Segmented } from "../toolbar/segmented";

type CodeView = "component" | "usage" | "install" | "font";
type CopyStatus = "idle" | "copied" | "failed";

interface CodePanelProps {
  source: ComponentSource;
  /** The component's own defaults: an install command only carries what differs. */
  defaults: ComponentConfig;
  config: ComponentConfig;
  clientComponent: boolean;
  /** The font picked in the preview, for the Font tab. */
  font?: string | null;
  /** The brand kit's heading font, if it has one. */
  headingFont?: string | null;
}

const NO_FONT = `/*
 * Components don't load fonts: they use your app's font, so one font
 * covers every component you copy.
 *
 * Pick a font in the preview toolbar to see how to install it with
 * Next.js, Vite or a plain <link>.
 */
`;

export function CodePanel({
  source,
  defaults,
  config,
  clientComponent,
  font: fontId = null,
  headingFont: headingFontId = null,
}: CodePanelProps) {
  const [view, setView] = useState<CodeView>("component");
  const [language, setLanguage] = useState<ExportLanguage>("tsx");
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const [setup, setSetup] = useState<FontSetup>("next");
  const [runner, setRunner] = useState<PackageRunner>("npm");
  const font = getFont(fontId);
  const headingFont = getFont(headingFontId);
  const hasFont = Boolean(font || headingFont);
  const hasUpload = Object.values(config).some((value) => typeof value === "string" && value.startsWith("data:"));

  const code = useMemo(() => {
    if (view === "font") {
      if (headingFont) return pairInstallCode(headingFont, font, setup);
      return font ? fontInstallCode(font, setup) : NO_FONT;
    }
    if (view === "install") {
      return installCommand(window.location.origin, source.fileName, encodeConfig(defaults, config), runner);
    }
    return view === "component"
      ? generateComponentCode(source[language], config, { clientComponent })
      : generateUsageCode(source);
  }, [view, language, source, defaults, config, clientComponent, font, headingFont, setup, runner]);

  const fileName =
    view === "font"
      ? hasFont
        ? (FONT_SETUPS.find((item) => item.id === setup)?.file ?? "font")
        : "fonts"
      : view === "install"
        ? "terminal"
        : view === "component"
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
              { value: "install", label: "Install" },
              { value: "usage", label: "Usage" },
              { value: "font", label: "Font" },
            ]}
          />
          {view === "install" ? (
            <Segmented
              tone="dark"
              label="Package manager"
              value={runner}
              onChange={setRunner}
              options={PACKAGE_RUNNERS.map((item) => ({ value: item.id, label: item.id }))}
            />
          ) : view === "font" ? (
            hasFont && (
              <Segmented
                tone="dark"
                label="Project type"
                value={setup}
                onChange={setSetup}
                options={FONT_SETUPS.map((item) => ({ value: item.id, label: item.label }))}
              />
            )
          ) : (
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
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden font-mono text-xs text-neutral-400 sm:inline">
            {fileName}
          </span>
          {view !== "install" && (
            <button
              type="button"
              onClick={download}
              className="rounded-lg px-2.5 py-1 text-xs font-medium text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-neutral-100"
            >
              Download
            </button>
          )}
          <button
            type="button"
            onClick={copy}
            className="min-w-24 rounded-lg bg-white px-3 py-1 text-xs font-semibold text-neutral-900 transition-colors hover:bg-neutral-200"
          >
            {copyStatus === "copied"
              ? "Copied!"
              : copyStatus === "failed"
                ? "Copy failed"
                : view === "install"
                  ? "Copy command"
                  : "Copy code"}
          </button>
        </div>
      </div>

      {/* Focusable so keyboard users can scroll long code. */}
      <pre
        tabIndex={0}
        aria-label={`${fileName} source`}
        className={`max-h-[32rem] overflow-auto p-5 font-mono text-[13px] leading-relaxed focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-violet-400 ${view === "install" ? "break-all whitespace-pre-wrap" : ""}`}
      >
        <code>{code}</code>
      </pre>

      {view === "install" && (
        <p className="border-t border-neutral-800 px-5 py-3 text-sm text-neutral-400">
          Run it in a project set up with the shadcn CLI. The file arrives with the settings you see here.
          {hasUpload && " Uploaded images don't fit in a command: copy the component's code to keep yours."}{" "}
          <Link href="/docs/cli" className="font-medium text-violet-300 underline-offset-4 hover:underline">
            How it works
          </Link>
        </p>
      )}

      <p aria-live="polite" className="sr-only">
        {copyStatus === "copied"
          ? `${view === "install" ? "Command" : "Code"} copied to clipboard`
          : copyStatus === "failed"
            ? "Could not copy code"
            : ""}
      </p>
    </section>
  );
}
