"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { registry } from "@/registry/index.generated";
import type { AnyComponentDefinition, ComponentConfig } from "@/registry/types";
import { brandValues } from "@/studio/brand-kit";
import { useBrandKit, usePreviewMode } from "@/studio/brand-kit-store";

/** The width blocks are drawn at before being scaled into a card. */
const BLOCK_WIDTH = 1280;

/**
 * A full section, drawn at desktop width and scaled to fit the card. It's a
 * picture of the block: inert, so its links and headings stay out of the
 * gallery's tab order and outline (the card's Customize link is the way in).
 */
function BlockThumbnail({ definition, props }: { definition: AnyComponentDefinition; props: ComponentConfig }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ scale: 0.3, height: 240 });
  const Preview = definition.component;

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) =>
      setSize({ scale: entry.contentRect.width / BLOCK_WIDTH, height: entry.contentRect.height }),
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frameRef} inert className="relative h-full w-full overflow-hidden">
      {/* At least as tall as the card, so the block's own background fills it. */}
      <div
        className="absolute top-0 left-0 flex origin-top-left"
        style={{ width: BLOCK_WIDTH, minHeight: size.height / size.scale, transform: `scale(${size.scale})` }}
      >
        <Preview {...props} />
      </div>
    </div>
  );
}

/** The width wide bars (card: "wide") are drawn at before being scaled. */
const WIDE_WIDTH = 860;

/**
 * A wide bar (a navbar, say), drawn at desktop width and scaled into the
 * card, so it shows its desktop layout rather than its phone menu. Inert,
 * like a block thumbnail.
 */
function WideThumbnail({ children }: { children: ReactNode }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / WIDE_WIDTH)));
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frameRef} inert className="flex h-full w-full items-center justify-center overflow-hidden">
      <div className="flex shrink-0 justify-center" style={{ width: WIDE_WIDTH, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}

/**
 * Shrinks a preview that's taller than its tile so none of it is cut off.
 * Width is left alone: components already fit or truncate their width.
 */
function FitToFrame({ children, top = false }: { children: ReactNode; top?: boolean }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const frame = frameRef.current;
    const content = contentRef.current;
    if (!frame || !content || typeof ResizeObserver === "undefined") return;
    // offsetHeight ignores the transform, so this measures the real size.
    const fit = () => setScale(Math.min(1, frame.clientHeight / Math.max(1, content.offsetHeight)));
    const observer = new ResizeObserver(fit);
    observer.observe(frame);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frameRef} className={`flex h-full w-full justify-center ${top ? "items-start" : "items-center"}`}>
      <div
        ref={contentRef}
        className={`flex w-full shrink-0 justify-center ${top ? "origin-top" : ""}`}
        style={scale < 1 ? { transform: `scale(${scale})` } : undefined}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * A gallery preview that follows the site-wide brand kit and Light/Dark
 * preview. The server and first render use the plain defaults (the kit is
 * only known in the browser), so the HTML always matches.
 */
export function BrandedPreview({ slug, className = "" }: { slug: string; className?: string }) {
  const { kit, enabled } = useBrandKit();
  const mode = usePreviewMode();
  const definition = Object.hasOwn(registry, slug) ? registry[slug] : null;
  if (!definition) return null;

  const Preview = definition.component;
  const props = enabled ? { ...definition.defaults, ...brandValues(definition, kit, mode) } : definition.defaults;
  const block = definition.layout === "block";
  // Overlays stay live: the trigger sits near the top and what it opens may
  // spill past the card (the card lets it), like a real menu would.
  const overlay = definition.stage === "overlay";

  return (
    <div
      data-mode={mode}
      className={`flex shrink-0 items-center justify-center transition-colors ${block ? "p-0" : "p-6"} ${
        overlay ? "overflow-visible rounded-t-2xl" : "overflow-hidden"
      } ${
        mode === "dark" ? "bg-neutral-950 bg-dots-dark" : "theme-light bg-canvas bg-dots"
      } ${className}`}
    >
      {block ? (
        <BlockThumbnail definition={definition} props={props} />
      ) : definition.card === "wide" ? (
        <WideThumbnail>
          <Preview {...props} />
        </WideThumbnail>
      ) : (
        <FitToFrame top={overlay}>
          <Preview {...props} />
        </FitToFrame>
      )}
    </div>
  );
}
