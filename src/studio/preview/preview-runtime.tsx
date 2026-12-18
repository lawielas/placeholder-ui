"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { fontStack, getFont, googleFontsUrl } from "@/config/fonts";
import { registry } from "@/registry/index.generated";
import type { ComponentConfig } from "@/registry/types";

import {
  isHelloMessage,
  isRenderMessage,
  isTrustedEvent,
  type PreviewCanvas,
  type PreviewMessage,
} from "./protocol";

interface PreviewRuntimeProps {
  slug: string;
}

/**
 * Runs inside the /preview/[slug] iframe. Renders one component on a bare
 * canvas and accepts configurations only from the parent studio window.
 */
export function PreviewRuntime({ slug }: PreviewRuntimeProps) {
  const definition = Object.hasOwn(registry, slug) ? registry[slug] : null;

  const [config, setConfig] = useState<ComponentConfig | null>(
    () => definition?.defaults ?? null,
  );
  const [canvas, setCanvas] = useState<PreviewCanvas>("light");
  const [replay, setReplay] = useState(0);
  // Only ids from the font list are accepted; the URL is built here.
  const [fontId, setFontId] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!definition) return;
    const parent = window.parent;
    if (parent === window) return; // Opened directly, not embedded.

    const post = (message: PreviewMessage) =>
      parent.postMessage(message, window.location.origin);

    function onMessage(event: MessageEvent) {
      if (!definition || !isTrustedEvent(event, parent)) return;

      if (isHelloMessage(event.data) && event.data.slug === slug) {
        post({ type: "pui:ready", slug });
        return;
      }

      if (!isRenderMessage(event.data) || event.data.slug !== slug) return;

      // Never trust the shape alone: validate against the component schema.
      const result = definition.schema.safeParse(event.data.config);
      if (!result.success) {
        post({ type: "pui:rejected", slug });
        return;
      }

      setConfig(result.data);
      setCanvas(event.data.canvas);
      setReplay(event.data.replay);
      setFontId(getFont(event.data.font)?.id ?? null);
    }

    window.addEventListener("message", onMessage);
    post({ type: "pui:ready", slug });
    return () => window.removeEventListener("message", onMessage);
  }, [definition, slug]);

  // Report the content height so the studio can size the frame to fit.
  useEffect(() => {
    const content = contentRef.current;
    const parent = window.parent;
    if (!content || parent === window || typeof ResizeObserver === "undefined") {
      return;
    }

    const report = () =>
      parent.postMessage(
        { type: "pui:resize", slug, height: Math.ceil(content.scrollHeight) },
        window.location.origin,
      );

    const observer = new ResizeObserver(report);
    observer.observe(content);
    return () => observer.disconnect();
  }, [slug]);

  // Load the chosen font from Google Fonts, once per font.
  useEffect(() => {
    const font = getFont(fontId);
    if (!font || document.querySelector(`link[data-font="${font.id}"]`)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = googleFontsUrl(font);
    link.dataset.font = font.id;
    document.head.appendChild(link);
  }, [fontId]);

  if (!definition || !config) return null;

  const font = getFont(fontId);

  const Component = definition.component;

  return (
    <main
      data-canvas={canvas}
      data-font={font?.id}
      style={
        font
          ? // A monospace pick also becomes the code font (Tailwind's font-mono),
            // so code-styled text such as the Copy Button snippet follows it too.
            // This site's theme inlines font-mono as var(--font-geist-mono).
            ({
              fontFamily: fontStack(font),
              ...(font.category === "mono" && { "--font-mono": fontStack(font), "--font-geist-mono": `"${font.name}"` }),
            } as CSSProperties)
          : undefined
      }
      className={`min-h-screen ${canvas === "dark" ? "bg-neutral-950 bg-dots-dark" : "bg-canvas bg-dots"}`}
    >
      <div
        ref={contentRef}
        className={
          definition.layout === "block"
            ? "flex min-h-[26rem] w-full items-stretch"
            : "flex min-h-[26rem] items-center justify-center p-10"
        }
      >
        {/* Remount on change so uncontrolled state and entry animations
            always reflect the current configuration. */}
        <Component key={`${JSON.stringify(config)}:${replay}`} {...config} />
      </div>
    </main>
  );
}
