"use client";

import { useId, useState, type FieldsetHTMLAttributes } from "react";

export type EmojiRatingConfig = {
  question: string;
  labels: string;
  emojis: string;
  thanks: string;
  showLabel: boolean;
  size: number;
  textColor: string;
  ringColor: string;
  backgroundColor: string;
};

export const emojiRatingDefaults: EmojiRatingConfig = {
  // @pui-defaults-start
  question: "How was your experience?",
  labels: "Terrible, Bad, Okay, Good, Great",
  emojis: "😡 🙁 😐 🙂 😍",
  thanks: "Thanks for your feedback!",
  showLabel: true,
  size: 40,
  textColor: "#1C1917",
  ringColor: "#6D28D9",
  backgroundColor: "#FFFFFF",
  // @pui-defaults-end
};

type EmojiRatingProps = Partial<EmojiRatingConfig> &
  Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange"> & {
    /** Form field name, so the rating submits with a form (value 1–5). */
    name?: string;
    onChange?: (rating: number, label: string) => void;
  };

/**
 * "How was your experience?" with faces to choose from. It's a fieldset of
 * native radio inputs: arrow keys move between faces, and each is named by
 * its word ("Great"), not its emoji. The chosen face pops and the others
 * fade to grayscale; the thank-you is announced politely.
 */
export function EmojiRating({
  question = emojiRatingDefaults.question,
  labels: labelsText = emojiRatingDefaults.labels,
  emojis: emojisText = emojiRatingDefaults.emojis,
  thanks = emojiRatingDefaults.thanks,
  showLabel = emojiRatingDefaults.showLabel,
  size = emojiRatingDefaults.size,
  textColor = emojiRatingDefaults.textColor,
  ringColor = emojiRatingDefaults.ringColor,
  backgroundColor = emojiRatingDefaults.backgroundColor,
  name,
  onChange,
  className = "",
  style,
  ...props
}: EmojiRatingProps) {
  const fallbackName = useId();
  const labels = labelsText.split(",").map((label) => label.trim()).filter(Boolean);
  const emojis = emojisText.trim().split(/\s+/).filter(Boolean);
  const count = Math.min(labels.length, emojis.length);
  const [rating, setRating] = useState(0);

  return (
    <fieldset
      {...props}
      className={`m-0 inline-flex min-w-0 flex-col items-center gap-3 rounded-2xl border border-black/10 px-6 py-5 shadow-sm ${className}`}
      style={{ backgroundColor, color: textColor, ...style }}
    >
      <legend className="sr-only">{question}</legend>
      <p aria-hidden="true" className="m-0 text-base font-semibold">
        {question}
      </p>
      <div className="flex gap-2">
        {Array.from({ length: count }, (_, index) => {
          const value = index + 1;
          const checked = rating === value;
          return (
            <label key={value} className="relative cursor-pointer">
              <input
                type="radio"
                name={name ?? fallbackName}
                value={value}
                checked={checked}
                onChange={() => {
                  setRating(value);
                  onChange?.(value, labels[index]);
                }}
                className="peer sr-only"
              />
              <span className="sr-only">{labels[index]}</span>
              <span
                aria-hidden="true"
                className={`grid place-items-center rounded-full transition-[scale,filter,opacity,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 hover:scale-110 hover:grayscale-0 motion-reduce:transition-none ${
                  checked ? "scale-125" : rating ? "opacity-60 grayscale" : ""
                }`}
                style={{
                  width: size,
                  height: size,
                  fontSize: size * 0.7,
                  outlineColor: ringColor,
                  boxShadow: checked ? `0 0 0 2px ${backgroundColor}, 0 0 0 4px ${ringColor}` : undefined,
                }}
              >
                {emojis[index]}
              </span>
            </label>
          );
        })}
      </div>
      <p aria-live="polite" className="m-0 min-h-5 text-sm" style={{ color: textColor }}>
        {rating > 0 && (
          <>
            {showLabel && <strong>{labels[rating - 1]}. </strong>}
            {thanks}
          </>
        )}
      </p>
    </fieldset>
  );
}
