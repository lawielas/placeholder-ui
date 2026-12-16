"use client";

import { useId, useRef, useState, type ComponentPropsWithoutRef, type CSSProperties } from "react";

export type TagInputConfig = {
  label: string;
  initialTags: string;
  placeholder: string;
  maxTags: number;
  tagColor: string;
  tagTextColor: string;
  textColor: string;
  labelColor: string;
  backgroundColor: string;
  borderColor: string;
  accentColor: string;
  borderRadius: number;
  width: number;
};

export const tagInputDefaults: TagInputConfig = {
  // @pui-defaults-start
  label: "Skills",
  initialTags: "React, TypeScript, Tailwind",
  placeholder: "Add a skill…",
  maxTags: 8,
  tagColor: "#EDE9FE",
  tagTextColor: "#5B21B6",
  textColor: "#0C0A09",
  labelColor: "#44403C",
  backgroundColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  accentColor: "#7C3AED",
  borderRadius: 12,
  width: 400,
  // @pui-defaults-end
};

type TagInputProps = Partial<TagInputConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "onChange"> & {
    onChange?: (tags: string[]) => void;
  };

/**
 * Type and press Enter or comma to add a tag; Backspace on an empty field
 * removes the last one. Every change is announced to screen readers.
 */
export function TagInput({
  label = tagInputDefaults.label,
  initialTags = tagInputDefaults.initialTags,
  placeholder = tagInputDefaults.placeholder,
  maxTags = tagInputDefaults.maxTags,
  tagColor = tagInputDefaults.tagColor,
  tagTextColor = tagInputDefaults.tagTextColor,
  textColor = tagInputDefaults.textColor,
  labelColor = tagInputDefaults.labelColor,
  backgroundColor = tagInputDefaults.backgroundColor,
  borderColor = tagInputDefaults.borderColor,
  accentColor = tagInputDefaults.accentColor,
  borderRadius = tagInputDefaults.borderRadius,
  width = tagInputDefaults.width,
  onChange,
  className = "",
  style,
  ...props
}: TagInputProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [tags, setTags] = useState(() =>
    initialTags.split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, maxTags),
  );
  const [draft, setDraft] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const full = tags.length >= maxTags;

  function update(next: string[], message: string) {
    setTags(next);
    setAnnouncement(message);
    onChange?.(next);
  }

  function add(raw: string) {
    const tag = raw.trim();
    if (!tag) return;
    if (full) return setAnnouncement(`You can add up to ${maxTags} tags.`);
    if (tags.some((existing) => existing.toLowerCase() === tag.toLowerCase())) {
      return setAnnouncement(`${tag} is already added.`);
    }
    update([...tags, tag], `${tag} added.`);
    setDraft("");
  }

  function remove(index: number) {
    const tag = tags[index];
    update(tags.filter((_, i) => i !== index), `${tag} removed.`);
    inputRef.current?.focus();
  }

  return (
    <div {...props} className={`w-full space-y-2 ${className}`} style={{ maxWidth: width, ...style }}>
      <label htmlFor={inputId} className="block text-sm font-medium" style={{ color: labelColor }}>
        {label}
      </label>
      <div
        onClick={() => inputRef.current?.focus()}
        className="flex min-h-11 flex-wrap items-center gap-1.5 border p-1.5 transition-shadow focus-within:shadow-[0_0_0_3px_var(--tag-ring)]"
        style={
          {
            backgroundColor,
            borderColor,
            borderRadius,
            "--tag-ring": `color-mix(in srgb, ${accentColor} 25%, transparent)`,
          } as CSSProperties
        }
      >
        <ul className="contents" aria-label={`${label} added`}>
          {tags.map((tag, index) => (
            <li
              key={tag}
              className="inline-flex items-center gap-1 rounded-md py-1 pr-1 pl-2.5 text-sm font-medium transition-[opacity,transform] duration-200 starting:scale-75 starting:opacity-0 motion-reduce:transition-none"
              style={{ backgroundColor: tagColor, color: tagTextColor }}
            >
              {tag}
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  remove(index);
                }}
                aria-label={`Remove ${tag}`}
                className="grid size-5 cursor-pointer place-items-center rounded transition-colors hover:bg-black/10 focus-visible:outline-2"
                style={{ outlineColor: accentColor }}
              >
                <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M4 4l8 8M12 4l-8 8" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
        <input
          ref={inputRef}
          id={inputId}
          value={draft}
          onChange={(event) => {
            const text = event.target.value;
            if (text.endsWith(",")) add(text.slice(0, -1));
            else setDraft(text);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add(draft);
            } else if (event.key === "Backspace" && !draft && tags.length > 0) {
              remove(tags.length - 1);
            }
          }}
          placeholder={full ? "" : placeholder}
          aria-describedby={`${inputId}-hint`}
          className="h-8 min-w-24 flex-1 bg-transparent px-1.5 text-sm outline-none"
          style={{ color: textColor }}
        />
      </div>
      <p id={`${inputId}-hint`} className="text-xs" style={{ color: labelColor }}>
        Press Enter or comma to add. {tags.length}/{maxTags}
      </p>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
