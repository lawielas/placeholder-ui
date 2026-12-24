"use client";

import { useId, useRef, useState, type ComponentPropsWithoutRef, type CSSProperties, type DragEvent } from "react";

import { Icon } from "../../shared/parts/icon";

export type FileDropzoneConfig = {
  title: string;
  hint: string;
  accept: string;
  maxSizeMb: number;
  maxFiles: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  errorColor: string;
  borderColor: string;
  borderRadius: number;
};

export const fileDropzoneDefaults: FileDropzoneConfig = {
  // @pui-defaults-start
  title: "Drop files here or choose them",
  hint: "PNG, JPG or PDF, up to 5 MB each",
  accept: ".png,.jpg,.jpeg,.pdf",
  maxSizeMb: 5,
  maxFiles: 4,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#6B6560",
  accentColor: "#4338CA",
  errorColor: "#B91C1C",
  borderColor: "#A8A29E",
  borderRadius: 16,
  // @pui-defaults-end
};

type FileDropzoneProps = Partial<FileDropzoneConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "title" | "onChange"> & {
    /** Every change to the list, with the files that passed. */
    onFilesChange?: (files: File[]) => void;
    /** Submits the files with a form. */
    name?: string;
  };

const UPLOAD = "M12 15V3m0 0L7 8m5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4";
const FILE = "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6";
const CLOSE = "M18 6 6 18M6 6l12 12";

function readableSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** The same rules as the accept attribute, which dropped files bypass: ".pdf", "image/*", "text/csv". */
function accepted(file: File, accept: string) {
  const rules = accept.split(",").map((rule) => rule.trim().toLowerCase()).filter(Boolean);
  if (rules.length === 0) return true;
  const [name, type] = [file.name.toLowerCase(), file.type.toLowerCase()];
  return rules.some((rule) =>
    rule.startsWith(".") ? name.endsWith(rule) : rule.endsWith("/*") ? type.startsWith(rule.slice(0, -1)) : type === rule,
  );
}

/**
 * Drag files in, or press it like any file field. It's a real file input
 * inside a label, so the keyboard and phones get the system's picker. Files
 * that don't fit are refused by name, with the reason. Always check files
 * again on your server.
 */
export function FileDropzone({
  title = fileDropzoneDefaults.title,
  hint = fileDropzoneDefaults.hint,
  accept = fileDropzoneDefaults.accept,
  maxSizeMb = fileDropzoneDefaults.maxSizeMb,
  maxFiles = fileDropzoneDefaults.maxFiles,
  surfaceColor = fileDropzoneDefaults.surfaceColor,
  textColor = fileDropzoneDefaults.textColor,
  mutedColor = fileDropzoneDefaults.mutedColor,
  accentColor = fileDropzoneDefaults.accentColor,
  errorColor = fileDropzoneDefaults.errorColor,
  borderColor = fileDropzoneDefaults.borderColor,
  borderRadius = fileDropzoneDefaults.borderRadius,
  onFilesChange,
  name,
  className = "",
  style,
  ...props
}: FileDropzoneProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);

  function update(next: File[]) {
    setFiles(next);
    onFilesChange?.(next);
    // Keep the real input in step with the list, so a form sends what's shown.
    if (inputRef.current && typeof DataTransfer !== "undefined") {
      const transfer = new DataTransfer();
      next.forEach((file) => transfer.items.add(file));
      inputRef.current.files = transfer.files;
    }
  }

  function add(incoming: File[]) {
    const problems: string[] = [];
    const next = [...files];
    for (const file of incoming) {
      if (!accepted(file, accept)) problems.push(`${file.name} isn't an accepted type.`);
      else if (file.size > maxSizeMb * 1024 * 1024) problems.push(`${file.name} is ${readableSize(file.size)}; the limit is ${maxSizeMb} MB.`);
      else if (next.some((item) => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified)) continue;
      else if (next.length >= maxFiles) problems.push(`${file.name} wasn't added: the limit is ${maxFiles} ${maxFiles === 1 ? "file" : "files"}.`);
      else next.push(file);
    }
    setErrors(problems);
    update(next);
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    add(Array.from(event.dataTransfer.files));
  }

  return (
    <div
      {...props}
      className={`w-full max-w-md text-sm ${className}`}
      style={{ ...style, "--dz-accent": accentColor, "--dz-border": borderColor, "--dz-soft": `color-mix(in srgb, ${accentColor} 8%, ${surfaceColor})` } as CSSProperties}
    >
      <label
        data-dragging={dragging || undefined}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={onDrop}
        className="flex cursor-pointer flex-col items-center gap-1 border-2 border-dashed border-[var(--dz-border)] px-6 py-9 text-center transition-colors hover:border-[var(--dz-accent)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--dz-accent)] data-dragging:border-[var(--dz-accent)] data-dragging:bg-[var(--dz-soft)]! motion-reduce:transition-none"
        style={{ backgroundColor: surfaceColor, color: textColor, borderRadius }}
      >
        <span className="mb-2" style={{ color: accentColor }}>
          <Icon d={UPLOAD} className="size-7" strokeWidth={1.75} />
        </span>
        <span className="font-semibold">{title}</span>
        {hint && (
          <span id={`${id}-hint`} style={{ color: mutedColor }}>
            {hint}
          </span>
        )}
        <input
          ref={inputRef}
          type="file"
          name={name}
          accept={accept || undefined}
          multiple={maxFiles > 1}
          aria-describedby={hint ? `${id}-hint` : undefined}
          onChange={(event) => add(Array.from(event.target.files ?? []))}
          className="sr-only"
        />
      </label>

      {files.length > 0 && (
        <ul aria-label="Chosen files" className="m-0 mt-3 list-none space-y-2 p-0">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.lastModified}-${index}`}
              className="flex items-center gap-3 border py-2 pr-2 pl-3"
              style={{ backgroundColor: surfaceColor, color: textColor, borderColor, borderRadius: Math.max(0, borderRadius - 6) }}
            >
              <span style={{ color: mutedColor }}>
                <Icon d={FILE} />
              </span>
              <span className="min-w-0 flex-1 truncate font-medium">{file.name}</span>
              <span className="shrink-0 text-xs tabular-nums" style={{ color: mutedColor }}>
                {readableSize(file.size)}
              </span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => {
                  setErrors([]);
                  update(files.filter((_, i) => i !== index));
                  inputRef.current?.focus();
                }}
                className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md hover:bg-[var(--dz-soft)] focus-visible:outline-2 focus-visible:outline-[var(--dz-accent)]"
              >
                <Icon d={CLOSE} className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div role="alert">
        {errors.length > 0 && (
          <ul
            className="m-0 mt-3 list-none space-y-1 border p-3 font-medium"
            style={{ backgroundColor: surfaceColor, color: errorColor, borderColor: errorColor, borderRadius: Math.max(0, borderRadius - 6) }}
          >
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        )}
      </div>
      <p role="status" className="sr-only">
        {files.length > 0 ? `${files.length} ${files.length === 1 ? "file" : "files"} chosen` : ""}
      </p>
    </div>
  );
}
