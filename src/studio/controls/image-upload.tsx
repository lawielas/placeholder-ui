"use client";

import { useRef, useState } from "react";

const TYPE_NAMES: Record<string, string> = {
  "image/png": "PNG",
  "image/jpeg": "JPEG",
  "image/webp": "WebP",
  "image/svg+xml": "SVG",
};

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function formatSize(bytes: number) {
  return bytes < 1024 ? `${bytes} bytes` : `${Math.round(bytes / 1024)} KB`;
}

/**
 * Uploads an image into the config as a data URL. Type and size are checked
 * before the file is read, so a big or wrong file never reaches the preview.
 */
export function ImageUpload({
  id,
  value,
  label,
  accept,
  maxBytes,
  describedBy,
  onChange,
}: {
  id: string;
  value: string;
  label: string;
  accept: string[];
  maxBytes: number;
  describedBy?: string;
  onChange: (value: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const types = accept.map((type) => TYPE_NAMES[type] ?? type).join(", ");
  const limitId = `${id}-limit`;
  const errorId = `${id}-error`;

  async function choose(file: File | undefined) {
    if (!file) return;
    if (!accept.includes(file.type)) {
      setError(`${file.name} isn't a supported image. Use ${types}.`);
    } else if (file.size > maxBytes) {
      setError(
        `${file.name} is ${formatSize(file.size)}. Use a logo of ${formatSize(maxBytes)} or less.`,
      );
    } else {
      try {
        onChange(await readAsDataUrl(file));
        setFileName(file.name);
        setError("");
      } catch {
        setError(`${file.name} couldn't be read. Try another file.`);
      }
    }
    // Let the same file be chosen again after a fix.
    if (input.current) input.current.value = "";
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-canvas">
          {value ? (
            <img
              src={value}
              alt=""
              className="max-h-10 max-w-10 object-contain"
            />
          ) : (
            <span className="text-[0.65rem] text-ink-soft">Sample</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <input
            ref={input}
            id={id}
            type="file"
            accept={accept.join(",")}
            aria-describedby={[describedBy, limitId, error ? errorId : ""]
              .filter(Boolean)
              .join(" ")}
            aria-invalid={error ? true : undefined}
            className="w-full text-sm text-ink-soft file:mr-3 file:rounded-lg file:border file:border-line file:bg-surface file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-ink hover:file:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            onChange={(e) => void choose(e.target.files?.[0])}
          />
          {value && (
            <p className="mt-1 truncate text-xs text-ink-soft">
              {fileName || "Your logo"} is in use.{" "}
              <button
                type="button"
                className="font-medium text-accent-strong underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-accent"
                onClick={() => {
                  onChange("");
                  setFileName("");
                  setError("");
                  input.current?.focus();
                }}
              >
                Remove {label.toLowerCase()}
              </button>
            </p>
          )}
        </div>
      </div>
      <p id={limitId} className="text-xs text-ink-soft">
        {types}, up to {formatSize(maxBytes)}.
      </p>
      <p
        id={errorId}
        role="alert"
        className="text-xs font-medium text-red-700 empty:hidden"
      >
        {error}
      </p>
    </div>
  );
}
