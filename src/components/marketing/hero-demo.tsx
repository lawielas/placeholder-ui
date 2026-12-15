"use client";

import Link from "next/link";
import { useState } from "react";

import {
  GradientButton,
  type GradientButtonConfig,
} from "@/registry/components/gradient-button/component";
import type { ComponentPreset } from "@/registry/types";

interface HeroDemoProps {
  /** Passed in as data so this client bundle doesn't pull in the registry (and Zod). */
  defaults: GradientButtonConfig;
  presets: ComponentPreset<GradientButtonConfig>[];
}

/** A tiny version of the studio: pick a preset, watch preview and code change together. */
export function HeroDemo({ defaults, presets }: HeroDemoProps) {
  const [presetId, setPresetId] = useState(presets[0].id);

  const preset = presets.find((item) => item.id === presetId) ?? presets[0];
  const config = { ...defaults, ...preset.values };
  const Button = GradientButton;

  const highlighted = ["gradientFrom", "gradientTo"] as const;

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_24px_60px_-30px_rgb(12_10_9/0.35)]">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="ml-2 font-mono text-xs text-muted">
          studio / gradient-button
        </span>
      </div>

      <div className="grid md:grid-cols-2">
        <div className="flex flex-col gap-6 border-b border-line bg-canvas bg-dots p-6 md:border-r md:border-b-0">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Preset">
            {presets.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === presetId}
                onClick={() => setPresetId(item.id)}
                className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-soft transition-colors hover:border-line-strong aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:text-accent-strong"
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="flex flex-1 items-center justify-center py-10">
            <Button {...config} />
          </div>
        </div>

        <pre
          aria-label="Exported code"
          tabIndex={0}
          className="overflow-x-auto bg-neutral-950 p-6 font-mono text-[13px] leading-relaxed text-neutral-400 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-violet-400"
        >
          <code>
            <span className="text-neutral-400">{"// gradient-button.tsx\n"}</span>
            <span className="text-violet-300">export const</span>
            {" gradientButtonDefaults = {\n"}
            {Object.entries(config).map(([key, value]) => {
              const isHot = (highlighted as readonly string[]).includes(key);
              return (
                <span
                  key={key}
                  className={isHot ? "-mx-6 block bg-violet-500/10 px-6 text-neutral-100" : "block"}
                >
                  {"  "}
                  {key}:{" "}
                  <span className={typeof value === "string" ? "text-emerald-300" : "text-amber-300"}>
                    {JSON.stringify(value)}
                  </span>
                  ,
                </span>
              );
            })}
            {"};"}
          </code>
        </pre>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-line px-4 py-3 text-xs text-muted">
        <span>0 runtime dependencies · React + Tailwind</span>
        <Link href="/components/gradient-button" className="font-medium text-accent hover:underline">
          Open full studio →
        </Link>
      </div>
    </div>
  );
}
