"use client";

import { useEffect, useId, useRef, useState } from "react";

import { FONT_CATEGORIES, FONTS, getFont } from "@/config/fonts";
import { sameValue } from "@/lib/config-value";
import { saveLastStudio } from "@/lib/last-studio";

import { brandValues, decodeKit, encodeKit, kitFonts } from "./brand-kit";
import { BrandKitCard } from "./brand-kit-panel";
import { setBrandKit, useBrandKit } from "./brand-kit-store";

import type {
  ComponentConfig,
  ComponentControl,
  ComponentDefinition,
  ComponentSource,
} from "@/registry/types";

import { ContrastPanel } from "./accessibility/contrast-panel";
import { ExplainerButton } from "./explainer/explainer-dialog";
import { CodePanel } from "./code-editor/code-panel";
import { ControlRenderer } from "./controls/control-renderer";
import { useComponentConfig } from "./hooks/use-component-config";
import { PreviewFrame, VIEWPORTS, type Viewport } from "./preview/preview-frame";
import type { PreviewCanvas } from "./preview/protocol";
import { Segmented } from "./toolbar/segmented";

interface ComponentStudioProps<T extends ComponentConfig> {
  definition: ComponentDefinition<T>;
  source: ComponentSource;
}

function isVisible<T extends ComponentConfig>(
  control: ComponentControl<T>,
  config: T,
) {
  return (
    !control.visibleWhen ||
    config[control.visibleWhen.key] === control.visibleWhen.equals
  );
}

export function ComponentStudio<T extends ComponentConfig>({
  definition,
  source,
}: ComponentStudioProps<T>) {
  const {
    config,
    updateConfig,
    validateValue,
    listIssues,
    applyPreset,
    resetProperty,
    resetConfig,
    isModified,
    ignoredParams,
  } = useComponentConfig(definition, { syncUrl: true });

  const [linkStatus, setLinkStatus] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (linkStatus === "idle") return;
    const timeout = setTimeout(() => setLinkStatus("idle"), 2000);
    return () => clearTimeout(timeout);
  }, [linkStatus]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkStatus("copied");
    } catch {
      setLinkStatus("failed");
    }
  }

  const [canvas, setCanvas] = useState<PreviewCanvas>("light");
  const [viewport, setViewport] = useState<Viewport>("full");
  const [replayCount, setReplayCount] = useState(0);
  const fontSelectId = useId();
  // Preview font: a studio setting (?typeface=inter), not part of the component.
  const [font, setFont] = useState<string | null>(null);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("typeface");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- adopting the URL once
    if (getFont(id)) setFont(id);
  }, []);

  // Brand kit: shared with the gallery (this browser). A ?kit= link wins.
  const { kit, enabled: kitEnabled } = useBrandKit();
  const [kitLoaded, setKitLoaded] = useState(false);

  useEffect(() => {
    const fromUrl = decodeKit(new URLSearchParams(window.location.search).get("kit"));
    if (fromUrl) setBrandKit({ kit: fromUrl, enabled: true });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- adopting the URL once
    setKitLoaded(true);
  }, []);

  // Keep the kit in the link while it's on.
  useEffect(() => {
    if (!kitLoaded) return;
    const url = new URL(window.location.href);
    if (kitEnabled) url.searchParams.set("kit", encodeKit(kit));
    else url.searchParams.delete("kit");
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }, [kit, kitEnabled, kitLoaded]);

  // Apply the kit (light or dark set, following the preview); when it's
  // turned off, give the component its own colors back.
  const kitWasOn = useRef(false);
  useEffect(() => {
    if (!kitLoaded || !definition.brand) return;
    if (kitEnabled) {
      applyPreset(brandValues(definition, kit, canvas) as Partial<T>);
    } else if (kitWasOn.current) {
      applyPreset(Object.fromEntries(Object.keys(definition.brand).map((key) => [key, definition.defaults[key]])) as Partial<T>);
    }
    kitWasOn.current = kitEnabled;
    // applyPreset is recreated each render; the inputs above decide when to apply.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kit, kitEnabled, kitLoaded, canvas, definition]);

  // The kit's fonts apply when the Font menu is left on the default; a
  // font picked in the menu replaces the body font for this preview.
  const brandFonts = kitEnabled ? kitFonts(kit) : { heading: null, body: null };
  const previewFont = font ?? brandFonts.body;
  const kitFontNames = [brandFonts.heading, brandFonts.body]
    .map((id) => getFont(id)?.name)
    .filter((name): name is string => Boolean(name));
  const defaultFontLabel = kitFontNames.length
    ? `Font: brand kit (${[...new Set(kitFontNames)].join(" + ")})`
    : "Font: your app's";

  function chooseFont(id: string | null) {
    setFont(id);
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("typeface", id);
    else url.searchParams.delete("typeface");
    window.history.replaceState(window.history.state, "", url);
    saveLastStudio(definition.id, url.search);
  }

  const visibleControls = definition.controls.filter((control) =>
    isVisible(control, config),
  );
  const groups = [...new Set(visibleControls.map((control) => control.group))];

  // Presets in a group take turns over the settings the group touches: a
  // preset is that group's starting values (defaults, or the brand kit's
  // colors) plus its own. So choosing one clears what another set, a
  // "default" preset really goes back, and only one per group is active.
  // Groups are independent (e.g. an Examples preset and a Theme preset).
  type Preset = (typeof definition.presets)[number];
  // Color looks (Ocean, Violet...) and settings (Plain, Large...) are two
  // separate choices, so an ungrouped row that mixes them is split: color
  // looks join the Theme row (or get a Colors row), settings become Style.
  const isColorPreset = (preset: Preset) =>
    Object.keys(preset.values).length > 0 &&
    Object.keys(preset.values).every((key) => typeof definition.defaults[key] === "string" && /^#[0-9a-f]{6}$/i.test(definition.defaults[key] as string));
  const ungrouped = definition.presets.filter((preset) => !preset.group);
  const splitRow = ungrouped.some(isColorPreset) && ungrouped.some((preset) => !isColorPreset(preset));
  const hasTheme = definition.presets.some((preset) => preset.group === "Theme");
  const groupOf = (preset: Preset) =>
    preset.group ?? (!splitRow ? "Presets" : isColorPreset(preset) ? (hasTheme ? "Theme" : "Colors") : "Style");
  const baseline: Partial<T> =
    kitEnabled && definition.brand ? { ...definition.defaults, ...(brandValues(definition, kit, canvas) as Partial<T>) } : definition.defaults;
  const keysOf = (group: string) =>
    new Set(definition.presets.filter((preset) => groupOf(preset) === group).flatMap((preset) => Object.keys(preset.values)));
  // Settings only this group sets. A setting another group also sets (say, a
  // color the Theme row owns) changes only when a preset sets it outright,
  // so picking an example doesn't undo Dark.
  const groupKeys = (group: string) => {
    const others = new Set(definition.presets.filter((preset) => groupOf(preset) !== group).flatMap((preset) => Object.keys(preset.values)));
    return [...keysOf(group)].filter((key) => !others.has(key));
  };
  const presetValues = (preset: Preset) =>
    ({
      ...Object.fromEntries(groupKeys(groupOf(preset)).map((key) => [key, baseline[key]])),
      ...preset.values,
    }) as Partial<T>;
  const isActivePreset = (preset: Preset) =>
    Object.entries(presetValues(preset)).every(([key, value]) => sameValue(config[key], value));
  /** Choose a preset, or click the chosen one again to go back to the starting values. */
  function togglePreset(preset: Preset) {
    if (!isActivePreset(preset)) return applyPreset(presetValues(preset));
    const keys = new Set([...groupKeys(groupOf(preset)), ...Object.keys(preset.values)]);
    applyPreset(Object.fromEntries([...keys].map((key) => [key, baseline[key]])) as Partial<T>);
  }
  // Theme (light/dark colors) always comes last, after the content presets.
  const presetGroups = [...new Set(definition.presets.map(groupOf))].sort(
    (a, b) => Number(a === "Theme") - Number(b === "Theme"),
  );

  const badges = [
    definition.dependencies.length === 0
      ? "0 dependencies"
      : `${definition.dependencies.length} dependencies`,
    definition.styling === "tailwind" ? "Tailwind CSS" : definition.styling,
    definition.clientComponent ? "Client component" : "Server-safe",
    `v${definition.version}`,
  ];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-6">
        <section
          aria-label="Preview"
          className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-emerald-500" />
              <h2 className="text-sm font-medium">Live preview</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Segmented
                label="Viewport"
                value={viewport}
                onChange={setViewport}
                options={Object.entries(VIEWPORTS).map(([value, item]) => ({
                  value: value as Viewport,
                  label: item.width ? `${item.label} ${item.width}` : item.label,
                }))}
              />
              {definition.explainer && <ExplainerButton name={definition.name} explainer={definition.explainer} />}
              <button
                type="button"
                onClick={copyLink}
                className="min-w-20 rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:text-ink"
              >
                {linkStatus === "copied"
                  ? "Link copied"
                  : linkStatus === "failed"
                    ? "Copy failed"
                    : "Copy link"}
              </button>
              <button
                type="button"
                onClick={() => setReplayCount((count) => count + 1)}
                className="rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:text-ink"
              >
                Replay
              </button>
              <label htmlFor={fontSelectId} className="sr-only">
                Preview font
              </label>
              <select
                id={fontSelectId}
                value={font ?? ""}
                onChange={(event) => chooseFont(event.target.value || null)}
                className="max-w-40 rounded-lg border border-line bg-surface px-2 py-1 text-xs font-medium text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
              >
                <option value="">{defaultFontLabel}</option>
                {FONT_CATEGORIES.map((category) => (
                  <optgroup key={category.id} label={category.label}>
                    {FONTS.filter((item) => item.category === category.id).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <Segmented
                label="Canvas"
                value={canvas}
                onChange={setCanvas}
                options={[
                  { value: "light", label: "Light" },
                  { value: "dark", label: "Dark" },
                ]}
              />
            </div>
          </div>

          {ignoredParams.length > 0 && (
            <p
              role="status"
              className="border-b border-warn-line bg-warn-soft px-4 py-2 text-xs text-warn"
            >
              Some settings in this link were invalid and were ignored:{" "}
              <span className="font-mono">{ignoredParams.join(", ")}</span>
            </p>
          )}

          <div
            className={
              viewport === "full"
                ? ""
                : "bg-[repeating-linear-gradient(45deg,var(--color-canvas),var(--color-canvas)_8px,var(--color-line)_8px,var(--color-line)_9px)] p-4 sm:p-6"
            }
          >
            <PreviewFrame
              slug={definition.id}
              title={`${definition.name} preview`}
              config={config}
              canvas={canvas}
              replay={replayCount}
              viewport={viewport}
              font={previewFont}
              headingFont={brandFonts.heading}
            />
          </div>

          <ul className="flex flex-wrap gap-2 border-t border-line px-4 py-3">
            {badges.map((badge) => (
              <li
                key={badge}
                className="rounded-full border border-line bg-canvas px-2.5 py-0.5 text-xs text-muted"
              >
                {badge}
              </li>
            ))}
          </ul>
        </section>

        <CodePanel
          source={source}
          defaults={definition.defaults}
          config={config}
          clientComponent={definition.clientComponent}
          font={previewFont}
          headingFont={brandFonts.heading}
        />
      </div>

      <aside
        aria-label="Customize"
        className="self-start rounded-2xl border border-line bg-surface shadow-xs lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto"
      >
        {/* Header and contrast stay pinned while the controls scroll. */}
        <div className="sticky top-0 z-20 space-y-3 border-b border-line bg-surface/95 px-5 py-3.5 backdrop-blur">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold">Customize</h2>
            <button
              type="button"
              disabled={!isModified}
              onClick={resetConfig}
              className="rounded-md px-2 py-1 text-xs font-medium text-muted transition-colors hover:bg-canvas hover:text-ink disabled:pointer-events-none disabled:opacity-40"
            >
              Reset all
            </button>
          </div>

          {definition.contrastPairs && (
            <ContrastPanel
              pairs={definition.contrastPairs}
              config={config}
              onFix={(key, value) => updateConfig(key, value as T[typeof key])}
            />
          )}
        </div>

        <div className="space-y-6 p-5">
          <div className="space-y-1.5">
            <BrandKitCard />
            {!definition.brand && (
              <p className="px-1 text-xs text-muted">This component keeps its own colors (they carry meaning or are part of its look).</p>
            )}
          </div>
          {presetGroups.map((presetGroup) => (
            <div key={presetGroup} role="group" aria-labelledby={`presets-${presetGroup}`} className="space-y-2.5">
              <h3 id={`presets-${presetGroup}`} className="text-xs font-semibold tracking-wider text-muted uppercase">
                {presetGroup}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {definition.presets.filter((preset) => groupOf(preset) === presetGroup).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isActivePreset(preset)}
                    onClick={() => togglePreset(preset)}
                    className="rounded-full border border-line px-3 py-1 text-xs font-medium text-ink-soft transition-colors hover:border-line-strong aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:text-accent-strong"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {groups.map((group) => (
            <div
              key={group}
              role="group"
              aria-labelledby={`group-${group}`}
              className="space-y-4 border-t border-line pt-5"
            >
              <h3
                id={`group-${group}`}
                className="text-xs font-semibold tracking-wider text-muted uppercase"
              >
                {group}
              </h3>

              {visibleControls
                .filter((control) => control.group === group)
                .map((control) => (
                  <ControlRenderer<T>
                    key={control.key}
                    control={control}
                    value={config[control.key]}
                    isModified={
                      !sameValue(config[control.key], definition.defaults[control.key])
                    }
                    onChange={(value) =>
                      updateConfig(control.key, value as T[typeof control.key])
                    }
                    onReset={() => resetProperty(control.key)}
                    listIssues={(value) => listIssues(control.key, value)}
                    allValues={config}
                    validate={(value) =>
                      validateValue(
                        control.key,
                        value,
                        "unit" in control ? control.unit : undefined,
                      )
                    }
                  />
                ))}
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
