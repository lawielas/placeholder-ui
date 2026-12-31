"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { fontFallback, getFont } from "@/config/fonts";
import { faceFamily } from "@/fonts/faces";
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
  const [headingFontId, setHeadingFontId] = useState<string | null>(null);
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
      setHeadingFontId(getFont(event.data.headingFont)?.id ?? null);
    }

    window.addEventListener("message", onMessage);
    post({ type: "pui:ready", slug });
    return () => window.removeEventListener("message", onMessage);
  }, [definition, slug]);

  // Sample links and forms point at pages that don't exist here, and following
  // one would replace the preview. On window, so components' own handlers run first.
  useEffect(() => {
    function stay(event: Event) {
      if (event.type === "submit") return event.preventDefault();
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (link && !link.getAttribute("href")!.startsWith("#")) event.preventDefault();
    }

    window.addEventListener("click", stay);
    window.addEventListener("submit", stay);
    return () => {
      window.removeEventListener("click", stay);
      window.removeEventListener("submit", stay);
    };
  }, []);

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

  // Self-hosted (src/fonts/faces.ts): the browser downloads a font only once text uses it.
  const font = getFont(fontId);
  const stack = font ? `${faceFamily(font.id)}, ${fontFallback(font.category)}` : undefined;
  const headingFont = getFont(headingFontId);
  const headingStack = headingFont
    ? `${faceFamily(headingFont.id)}, ${fontFallback(headingFont.category)}`
    : undefined;

  const Component = definition.component;

  return (
    <main
      data-canvas={canvas}
      data-font={font?.id}
      data-heading-font={headingFont?.id}
      style={
        {
          ...(stack && {
            fontFamily: stack,
            // A monospace pick also becomes the code font (Tailwind's font-mono),
            // so code-styled text such as the Copy Button snippet follows it too.
            // This site's theme inlines font-mono as var(--font-geist-mono).
            ...(font?.category === "mono" && { "--font-mono": stack, "--font-geist-mono": faceFamily(font.id) }),
          }),
          ...(headingStack && { "--pui-heading-font": headingStack }),
        } as CSSProperties
      }
      className={`min-h-screen ${canvas === "dark" ? "bg-neutral-950 bg-dots-dark" : "bg-canvas bg-dots"}`}
    >
      <div
        ref={contentRef}
        className={
          definition.layout === "block"
            ? "flex min-h-[26rem] w-full items-stretch"
            : definition.stage === "overlay"
              ? "flex min-h-[30rem] items-start justify-center px-10 pt-16 pb-10"
              : "flex min-h-[26rem] items-center justify-center p-10"
        }
      >
        {/* Remount on change so uncontrolled state and entry animations
            always reflect the current configuration. Overlays are the
            exception: one you've opened stays open while you edit it. */}
        <Component
          key={definition.stage === "overlay" ? `${replay}` : `${JSON.stringify(config)}:${replay}`}
          {...config}
        />
      </div>
    </main>
  );
}
