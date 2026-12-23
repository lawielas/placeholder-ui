"use client";

import { useEffect, useRef, useState } from "react";

import type { ComponentConfig } from "@/registry/types";

import {
  type HelloMessage,
  isPreviewMessage,
  isTrustedEvent,
  type PreviewCanvas,
  type RenderMessage,
} from "./protocol";

export const VIEWPORTS = {
  full: { label: "Full", width: null },
  tablet: { label: "Tablet", width: 768 },
  mobile: { label: "Mobile", width: 375 },
} as const;

export type Viewport = keyof typeof VIEWPORTS;

const MIN_HEIGHT = 416;

function sayHello(iframe: HTMLIFrameElement | null, slug: string) {
  const hello: HelloMessage = { type: "pui:hello", slug };
  iframe?.contentWindow?.postMessage(hello, window.location.origin);
}

interface PreviewFrameProps {
  slug: string;
  title: string;
  config: ComponentConfig;
  canvas: PreviewCanvas;
  replay: number;
  viewport: Viewport;
  /** Font id to preview, or null for the app's own font. */
  font?: string | null;
  /** Font id for headings (from the brand kit), or null. */
  headingFont?: string | null;
}

/**
 * Renders the component inside an isolated, same-origin iframe and keeps it
 * in sync over postMessage. Fixed viewports use the iframe's real width, so
 * media and container queries respond as on a device; when that width does
 * not fit, the frame is scaled down visually.
 */
export function PreviewFrame({
  slug,
  title,
  config,
  canvas,
  replay,
  viewport,
  font = null,
  headingFont = null,
}: PreviewFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [handshakes, setHandshakes] = useState(0);
  const [height, setHeight] = useState(MIN_HEIGHT);
  const [containerWidth, setContainerWidth] = useState<number | null>(null);
  const [rejected, setRejected] = useState(false);

  // Listen for the preview's handshake, size reports and rejections.
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (!isTrustedEvent(event, iframeRef.current?.contentWindow)) return;
      if (!isPreviewMessage(event.data) || event.data.slug !== slug) return;

      switch (event.data.type) {
        case "pui:ready":
          // A counter, so a reloaded frame triggers a fresh render message.
          setHandshakes((count) => count + 1);
          break;
        case "pui:resize":
          setHeight(Math.max(MIN_HEIGHT, event.data.height));
          break;
        case "pui:rejected":
          setRejected(true);
          break;
      }
    }

    window.addEventListener("message", onMessage);
    // The preview may have hydrated (and announced itself) before this
    // listener existed; ask again so the handshake can't be missed.
    sayHello(iframeRef.current, slug);
    return () => window.removeEventListener("message", onMessage);
  }, [slug]);

  // Send the current configuration once the frame is ready, and on change.
  useEffect(() => {
    const target = iframeRef.current?.contentWindow;
    if (!handshakes || !target) return;

    const message: RenderMessage = { type: "pui:render", slug, config, canvas, replay, font, headingFont };
    target.postMessage(message, window.location.origin);
    setRejected(false);
  }, [handshakes, slug, config, canvas, replay, font, headingFont]);

  // Track the available width to scale fixed viewports that don't fit.
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(([entry]) =>
      setContainerWidth(entry.contentRect.width),
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const width = VIEWPORTS[viewport].width;
  const scale =
    width && containerWidth ? Math.min(1, containerWidth / width) : 1;

  return (
    <div ref={containerRef} className="w-full">
      <div
        className={`mx-auto overflow-hidden ${width ? "rounded-xl border border-line shadow-sm" : ""}`}
        style={{
          width: width ? width * scale : "100%",
          height: height * scale,
        }}
      >
        <iframe
          ref={iframeRef}
          src={`/preview/${slug}`}
          title={title}
          // Set once the handshake completes: both studio and preview are live.
          data-ready={handshakes > 0 || undefined}
          // Blocks popups and top-level navigation. Forms may submit (within
          // the frame only), or sign-in and settings blocks couldn't be tried:
          // a sandbox without allow-forms drops the submit event entirely.
          sandbox="allow-scripts allow-same-origin allow-forms"
          onLoad={(event) => sayHello(event.currentTarget, slug)}
          className="block border-0"
          style={{
            width: width ?? "100%",
            height,
            transform: scale < 1 ? `scale(${scale})` : undefined,
            transformOrigin: "top left",
          }}
        />
      </div>

      {rejected && (
        <p role="status" className="mt-2 text-center text-xs text-red-600">
          The preview rejected this configuration.
        </p>
      )}
    </div>
  );
}
