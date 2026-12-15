"use client";

import { useEffect, useRef, useState } from "react";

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

  if (!definition || !config) return null;

  const Component = definition.component;

  return (
    <main
      data-canvas={canvas}
      className={`min-h-screen ${canvas === "dark" ? "bg-neutral-950 bg-dots-dark" : "bg-canvas bg-dots"}`}
    >
      <div
        ref={contentRef}
        className="flex min-h-[26rem] items-center justify-center p-10"
      >
        {/* Remount on change so uncontrolled state and entry animations
            always reflect the current configuration. */}
        <Component key={`${JSON.stringify(config)}:${replay}`} {...config} />
      </div>
    </main>
  );
}
