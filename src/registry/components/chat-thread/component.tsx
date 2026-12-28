"use client";

import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";

import { Icon } from "../../shared/parts/icon";

export type ChatMessage = { author: string; text: string; time: string; mine: boolean };

export type ChatThreadConfig = {
  title: string;
  messages: ChatMessage[];
  placeholder: string;
  height: number;
  width: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  onAccentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const chatThreadDefaults: ChatThreadConfig = {
  // @pui-defaults-start
  title: "Kitchen renovation",
  messages: [
    { author: "Lena", text: "The tiles arrived! Two boxes are the wrong green though.", time: "09:12", mine: false },
    { author: "Lena", text: "Should I send them back or wait for you?", time: "09:12", mine: false },
    { author: "You", text: "Wait for me, I'll be there at noon.", time: "09:20", mine: true },
    { author: "Omar", text: "I can start on the other wall in the meantime.", time: "09:24", mine: false },
    { author: "You", text: "Perfect, thank you both.", time: "09:25", mine: true },
  ],
  placeholder: "Write a message",
  height: 420,
  width: 420,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#0F766E",
  onAccentColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  borderRadius: 20,
  // @pui-defaults-end
};

type ChatThreadProps = Partial<ChatThreadConfig> &
  ComponentPropsWithoutRef<"section"> & {
    /** Send it. Messages appear right away; add the real one to `messages` and it replaces them. */
    onSend?: (text: string) => void;
  };

/**
 * A conversation with a box to answer. New messages are announced as they
 * arrive, and the list follows them, unless you've scrolled up to read.
 * Enter sends, Shift+Enter starts a new line.
 */
export function ChatThread({
  title = chatThreadDefaults.title,
  messages = chatThreadDefaults.messages,
  placeholder = chatThreadDefaults.placeholder,
  height = chatThreadDefaults.height,
  width = chatThreadDefaults.width,
  surfaceColor = chatThreadDefaults.surfaceColor,
  textColor = chatThreadDefaults.textColor,
  mutedColor = chatThreadDefaults.mutedColor,
  accentColor = chatThreadDefaults.accentColor,
  onAccentColor = chatThreadDefaults.onAccentColor,
  borderColor = chatThreadDefaults.borderColor,
  borderRadius = chatThreadDefaults.borderRadius,
  onSend,
  className = "",
  style,
  ...props
}: ChatThreadProps) {
  const id = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const atEnd = useRef(true);
  const [sent, setSent] = useState<ChatMessage[]>([]);

  // What was sent here is only a stand-in until `messages` itself changes.
  const source = JSON.stringify(messages);
  const [seen, setSeen] = useState(source);
  if (source !== seen) {
    setSeen(source);
    setSent([]);
  }
  const all = [...messages, ...sent];

  useEffect(() => {
    const list = listRef.current;
    if (list && atEnd.current) list.scrollTop = list.scrollHeight;
  }, [all.length]);

  function send(form: HTMLFormElement) {
    const field = form.elements.namedItem("message") as HTMLTextAreaElement;
    const text = field.value.trim();
    if (!text) return;
    const now = new Date();
    atEnd.current = true;
    setSent([
      ...sent,
      { author: "You", text, time: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`, mine: true },
    ]);
    onSend?.(text);
    field.value = "";
    field.focus();
  }

  const bubble = Math.min(borderRadius, 18);

  return (
    <section
      {...props}
      aria-labelledby={`${id}-title`}
      className={`flex w-full flex-col overflow-hidden border ${className}`}
      style={{ maxWidth: width, height, backgroundColor: surfaceColor, color: textColor, borderColor, borderRadius, ...style }}
    >
      <p id={`${id}-title`} className="border-b px-4 py-3 text-sm font-semibold" style={{ borderColor }}>
        {title}
      </p>
      {/* Focusable, so the keyboard can scroll back. */}
      <div
        ref={listRef}
        role="log"
        aria-labelledby={`${id}-title`}
        tabIndex={0}
        onScroll={(event) => {
          const list = event.currentTarget;
          atEnd.current = list.scrollHeight - list.scrollTop - list.clientHeight < 40;
        }}
        className="flex flex-1 flex-col overflow-y-auto overscroll-contain p-4 focus-visible:outline-2 focus-visible:-outline-offset-2"
        style={{ outlineColor: accentColor }}
      >
        {all.map((message, index) => {
          const previous = all[index - 1];
          const next = all[index + 1];
          const same = (other?: ChatMessage) => other !== undefined && other.mine === message.mine && other.author === message.author;
          return (
            <div
              key={index}
              className={`flex max-w-[82%] flex-col ${message.mine ? "items-end self-end" : "items-start self-start"} ${index === 0 ? "mt-auto" : same(previous) ? "mt-1" : "mt-4"}`}
            >
              {same(previous) || message.mine ? (
                <span className="sr-only">{message.author}: </span>
              ) : (
                <span className="mb-1 px-1 text-xs font-medium" style={{ color: mutedColor }}>
                  {message.author}
                </span>
              )}
              <p
                className="px-3.5 py-2 text-sm break-words whitespace-pre-line [overflow-wrap:anywhere]"
                style={{
                  borderRadius: bubble,
                  [message.mine ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: same(next) ? bubble : Math.min(bubble, 5),
                  backgroundColor: message.mine ? accentColor : `color-mix(in srgb, ${textColor} 8%, ${surfaceColor})`,
                  color: message.mine ? onAccentColor : textColor,
                }}
              >
                {message.text}
              </p>
              {!same(next) && message.time && (
                <span className="mt-1 px-1 text-xs tabular-nums" style={{ color: mutedColor }}>
                  {message.time}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <form
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          send(event.currentTarget);
        }}
        className="flex items-end gap-2 border-t p-3"
        style={{ borderColor }}
      >
        <textarea
          name="message"
          rows={1}
          aria-label={placeholder}
          placeholder={placeholder}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            send(event.currentTarget.form!);
          }}
          className="field-sizing-content max-h-28 min-h-11 min-w-0 flex-1 resize-none border px-3.5 py-2.5 text-sm placeholder:text-[inherit] placeholder:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-1"
          style={{ backgroundColor: surfaceColor, borderColor, borderRadius: Math.min(borderRadius, 22), outlineColor: accentColor }}
        />
        <button
          type="submit"
          aria-label="Send"
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
          style={{ backgroundColor: accentColor, color: onAccentColor, outlineColor: accentColor }}
        >
          <Icon d="m5 12 7-7 7 7M12 19V5" />
        </button>
      </form>
    </section>
  );
}
