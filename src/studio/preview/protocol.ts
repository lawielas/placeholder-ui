/**
 * Messages between the studio (parent window) and the isolated preview
 * (iframe at /preview/[slug]). Both sides only accept messages from the same
 * origin and from the expected window, and check the shape before use.
 * The preview additionally validates `config` against the component schema.
 */
import type { ComponentConfig } from "@/registry/types";

export type PreviewCanvas = "light" | "dark";

/** Studio → preview: render this configuration. */
export interface RenderMessage {
  type: "pui:render";
  slug: string;
  config: ComponentConfig;
  canvas: PreviewCanvas;
  replay: number;
  /** Font id to preview (from src/config/fonts.ts), or null for the app font. */
  font?: string | null;
  /** Font id for headings (the brand kit's heading font), or null. */
  headingFont?: string | null;
}

/**
 * Studio → preview: "are you there?". Either side may hydrate first, so the
 * studio asks once its listener is attached and the preview answers with
 * `pui:ready`; the preview also announces itself on start.
 */
export interface HelloMessage {
  type: "pui:hello";
  slug: string;
}

export function isHelloMessage(data: unknown): data is HelloMessage {
  return isRecord(data) && data.type === "pui:hello" && typeof data.slug === "string";
}

/** Preview → studio: the iframe is ready to receive a configuration. */
export interface ReadyMessage {
  type: "pui:ready";
  slug: string;
}

/** Preview → studio: rendered content height, so the frame can fit it. */
export interface ResizeMessage {
  type: "pui:resize";
  slug: string;
  height: number;
}

/** Preview → studio: a configuration was rejected. */
export interface RejectedMessage {
  type: "pui:rejected";
  slug: string;
}

export type PreviewMessage = ReadyMessage | ResizeMessage | RejectedMessage;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const isScalar = (item: unknown) => ["string", "number", "boolean"].includes(typeof item);

/** Scalars, lists of scalars, and lists of rows (whose fields may be short lists, like a column's links). */
function isConfigValue(item: unknown): boolean {
  if (isScalar(item)) return true;
  if (!Array.isArray(item) || item.length > 50) return false;
  return item.every(
    (entry) =>
      isScalar(entry) ||
      (isRecord(entry) &&
        Object.values(entry).every(
          (field) =>
            isScalar(field) ||
            (Array.isArray(field) &&
              field.length <= 50 &&
              field.every((inner) => isScalar(inner) || (isRecord(inner) && Object.values(inner).every(isScalar)))),
        )),
  );
}

function isPrimitiveRecord(value: unknown): value is ComponentConfig {
  return isRecord(value) && Object.values(value).every(isConfigValue);
}

export function isRenderMessage(data: unknown): data is RenderMessage {
  return (
    isRecord(data) &&
    data.type === "pui:render" &&
    typeof data.slug === "string" &&
    isPrimitiveRecord(data.config) &&
    (data.canvas === "light" || data.canvas === "dark") &&
    typeof data.replay === "number" &&
    Number.isFinite(data.replay) &&
    (data.font === undefined || data.font === null || (typeof data.font === "string" && data.font.length <= 40)) &&
    (data.headingFont === undefined ||
      data.headingFont === null ||
      (typeof data.headingFont === "string" && data.headingFont.length <= 40))
  );
}

export function isPreviewMessage(data: unknown): data is PreviewMessage {
  if (!isRecord(data) || typeof data.slug !== "string") return false;

  switch (data.type) {
    case "pui:ready":
    case "pui:rejected":
      return true;
    case "pui:resize":
      return (
        typeof data.height === "number" &&
        Number.isFinite(data.height) &&
        data.height >= 0
      );
    default:
      return false;
  }
}

/** True when a message event comes from `expected` on our own origin. */
export function isTrustedEvent(
  event: MessageEvent,
  expected: MessageEventSource | null | undefined,
) {
  return (
    expected != null &&
    event.source === expected &&
    event.origin === window.location.origin
  );
}
