"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type HTMLAttributes,
} from "react";

export type TranslateWordConfig = {
  prefix: string;
  /** Translations: a language code (BCP 47, like es or pt-BR) and its text. */
  words: { lang: string; text: string }[];
  suffix: string;
  as: "h1" | "h2" | "h3" | "p";
  effect: "slide" | "blur" | "flip";
  interval: number;
  languageLabel: "native" | "english" | "none";
  showPauseButton: boolean;
  align: "left" | "center";
  textColor: string;
  accentColor: string;
  fontSize: number;
};

export const translateWordDefaults: TranslateWordConfig = {
  // @pui-defaults-start
  prefix: "Say",
  words:
    [
    { lang: "en", text: "hello" },
    { lang: "es", text: "hola" },
    { lang: "fr", text: "bonjour" },
    { lang: "ja", text: "こんにちは" },
    { lang: "ar", text: "مرحبًا" },
    { lang: "hi", text: "नमस्ते" },
    { lang: "sw", text: "jambo" },
    { lang: "zh", text: "你好" },
    { lang: "ha", text: "sannu" },
    { lang: "ko", text: "안녕하세요" },
    { lang: "pt", text: "olá" },
  ],
  suffix: "to everyone.",
  as: "h2",
  effect: "slide",
  interval: 2000,
  languageLabel: "english",
  showPauseButton: true,
  align: "center",
  textColor: "#0C0A09",
  accentColor: "#6D28D9",
  fontSize: 44,
  // @pui-defaults-end
};

type TranslateWordProps = Partial<TranslateWordConfig> &
  HTMLAttributes<HTMLDivElement> & {
    /** Control pausing from outside, e.g. a site-wide "pause animations" switch. Overrides the button. */
    paused?: boolean;
  };

type Phrase = { lang: string; dir: "ltr" | "rtl"; text: string };

const RTL_LANGUAGES = new Set([
  "ar",
  "he",
  "fa",
  "ur",
  "ps",
  "sd",
  "yi",
  "dv",
  "ug",
  "ckb",
]);

// [native name, English name]. Other codes fall back to the code itself.
const LANGUAGE_NAMES: Record<string, [string, string]> = {
  en: ["English", "English"],
  es: ["Español", "Spanish"],
  fr: ["Français", "French"],
  de: ["Deutsch", "German"],
  pt: ["Português", "Portuguese"],
  it: ["Italiano", "Italian"],
  nl: ["Nederlands", "Dutch"],
  ru: ["Русский", "Russian"],
  uk: ["Українська", "Ukrainian"],
  pl: ["Polski", "Polish"],
  tr: ["Türkçe", "Turkish"],
  el: ["Ελληνικά", "Greek"],
  sv: ["Svenska", "Swedish"],
  ar: ["العربية", "Arabic"],
  he: ["עברית", "Hebrew"],
  fa: ["فارسی", "Persian"],
  ur: ["اردو", "Urdu"],
  hi: ["हिन्दी", "Hindi"],
  bn: ["বাংলা", "Bengali"],
  pa: ["ਪੰਜਾਬੀ", "Punjabi"],
  ta: ["தமிழ்", "Tamil"],
  ja: ["日本語", "Japanese"],
  ko: ["한국어", "Korean"],
  zh: ["中文", "Chinese"],
  vi: ["Tiếng Việt", "Vietnamese"],
  th: ["ไทย", "Thai"],
  id: ["Bahasa Indonesia", "Indonesian"],
  ms: ["Bahasa Melayu", "Malay"],
  fil: ["Filipino", "Filipino"],
  sw: ["Kiswahili", "Swahili"],
  ha: ["Hausa", "Hausa"],
  yo: ["Yorùbá", "Yoruba"],
  ig: ["Igbo", "Igbo"],
  am: ["አማርኛ", "Amharic"],
};

/** Tag each translation with its direction (Arabic, Hebrew… read right to left). */
function parsePhrases(source: { lang: string; text: string }[]): Phrase[] {
  return source.flatMap(({ lang, text }) => {
    if (!lang.trim() || !text.trim()) return [];
    const base = lang.trim().split("-")[0].toLowerCase();
    return [{ lang: lang.trim(), dir: RTL_LANGUAGES.has(base) ? "rtl" : "ltr", text: text.trim() }];
  });
}

function languageName(lang: string, style: "native" | "english") {
  const names = LANGUAGE_NAMES[lang.split("-")[0].toLowerCase()];
  return names ? names[style === "native" ? 0 : 1] : lang;
}

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function useReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia?.(REDUCED_MOTION);
      query?.addEventListener?.("change", onChange);
      return () => query?.removeEventListener?.("change", onChange);
    },
    () => window.matchMedia?.(REDUCED_MOTION).matches ?? false,
    () => false,
  );
}

const MOTION =
  "transition-[opacity,translate,filter,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

const EFFECTS = {
  slide: {
    enter: "starting:translate-y-full starting:opacity-0",
    shown: "translate-y-0 opacity-100",
    exit: "-translate-y-full opacity-0",
  },
  blur: {
    enter: "starting:opacity-0 starting:blur-[8px]",
    shown: "opacity-100 blur-[0px]",
    exit: "opacity-0 blur-[8px]",
  },
  flip: {
    enter: "starting:[transform:rotateX(90deg)] starting:opacity-0",
    shown: "[transform:rotateX(0deg)] opacity-100",
    exit: "[transform:rotateX(-90deg)] opacity-0",
  },
};

/**
 * A sentence with one part that changes language: "Say hola to everyone."
 * The word's slot glides to each word's width, so the sentence closes up
 * around short words. Each word carries its own lang and dir, so it's
 * pronounced and laid out correctly. Screen readers hear the sentence once with the first word;
 * the cycling is visual, pauses on hover, has a pause button (WCAG 2.2.2)
 * and stays still with reduced motion until someone presses play.
 */
export function TranslateWord({
  prefix = translateWordDefaults.prefix,
  words: wordsText = translateWordDefaults.words,
  suffix = translateWordDefaults.suffix,
  as: Tag = translateWordDefaults.as,
  effect = translateWordDefaults.effect,
  interval = translateWordDefaults.interval,
  languageLabel = translateWordDefaults.languageLabel,
  showPauseButton = translateWordDefaults.showPauseButton,
  paused: pausedProp,
  align = translateWordDefaults.align,
  textColor = translateWordDefaults.textColor,
  accentColor = translateWordDefaults.accentColor,
  fontSize = translateWordDefaults.fontSize,
  className = "",
  style,
  onPointerEnter,
  onPointerLeave,
  ...props
}: TranslateWordProps) {
  const words = parsePhrases(wordsText);
  // Re-measure when the words change, not when an equal array is passed again.
  const wordsKey = words.map((word) => word.text).join("\n");
  const count = words.length;

  const reducedMotion = useReducedMotion();
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [hovering, setHovering] = useState(false);
  const [step, setStep] = useState(0);

  const paused = pausedProp ?? userPaused ?? reducedMotion;
  const active = count > 0 ? step % count : 0;
  const previous = step > 0 && count > 1 ? (step - 1) % count : -1;
  const effectClasses = EFFECTS[effect];

  useEffect(() => {
    if (paused || hovering || count < 2) return;
    const timer = setTimeout(() => setStep((value) => value + 1), interval);
    return () => clearTimeout(timer);
  }, [paused, hovering, count, interval, step]);

  const primary = words[0];
  const current = words[active];

  // Size the slot to the current word. Changing width animates (CSS
  // transition), and a ResizeObserver refits after fonts load or resize.
  const slotRef = useRef<HTMLSpanElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  useIsomorphicLayoutEffect(() => {
    const slot = slotRef.current;
    const word = wordRefs.current[active];
    if (!slot || !word) return;
    const fit = () => {
      slot.style.width = `${Math.ceil(word.getBoundingClientRect().width)}px`;
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(fit);
    observer.observe(word);
    return () => observer.disconnect();
  }, [active, wordsKey, fontSize]);

  // Big text gets smaller on a phone instead of running off the side.
  const textSize = `min(${fontSize}px, 18vw)`;

  return (
    <div
      {...props}
      className={`flex flex-col gap-3 ${align === "center" ? "items-center text-center" : "items-start text-left"} ${className}`}
      style={{ color: textColor, ...style }}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovering(true);
        onPointerEnter?.(event);
      }}
      onPointerLeave={(event) => {
        setHovering(false);
        onPointerLeave?.(event);
      }}
    >
      <Tag
        className="font-semibold tracking-tight [overflow-wrap:anywhere]"
        style={{ fontSize: textSize, lineHeight: 1.25 }}
      >
        <span className="sr-only">
          {prefix && <>{prefix} </>}
          {primary && (
            <span lang={primary.lang} dir={primary.dir}>
              {primary.text}
            </span>
          )}
          {suffix && <> {suffix}</>}
        </span>
        <span aria-hidden="true">
          {prefix && <>{prefix} </>}
          <span
            ref={slotRef}
            data-slot=""
            className={`inline-grid grid-cols-[minmax(0,1fr)] justify-items-center overflow-hidden py-[0.1em] align-bottom transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${effect === "flip" ? "[perspective:600px]" : ""}`}
            style={{ color: accentColor }}
          >
            {words.map((word, index) =>
              index === active || index === previous ? (
                <span
                  key={index}
                  ref={(node) => {
                    wordRefs.current[index] = node;
                  }}
                  lang={word.lang}
                  dir={word.dir}
                  data-phrase={index === active ? "shown" : "exit"}
                  className={`whitespace-nowrap [grid-area:1/1] ${MOTION} ${step > 0 ? effectClasses.enter : ""} ${
                    index === active ? effectClasses.shown : effectClasses.exit
                  }`}
                >
                  {word.text}
                </span>
              ) : null,
            )}
          </span>
          {suffix && <> {suffix}</>}
        </span>
      </Tag>

      {count > 1 && (showPauseButton || languageLabel !== "none") && (
        <div className="flex items-center gap-2.5">
          {languageLabel !== "none" && current && (
            <span
              aria-hidden="true"
              lang={languageLabel === "native" ? current.lang : undefined}
              className="rounded-full px-2.5 py-1 text-xs font-semibold"
              style={{
                color: accentColor,
                backgroundColor: `color-mix(in srgb, ${accentColor} 10%, white)`,
              }}
            >
              {languageName(current.lang, languageLabel)}
            </span>
          )}
          {showPauseButton && (
            <button
              type="button"
              onClick={() => setUserPaused(!paused)}
              aria-label={paused ? "Play translations" : "Pause translations"}
              className="grid size-8 cursor-pointer place-items-center rounded-full border bg-white/80 backdrop-blur transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                color: "#0C0A09",
                borderColor: "rgb(0 0 0 / 0.12)",
                outlineColor: accentColor,
              }}
            >
              <svg
                viewBox="0 0 16 16"
                width="12"
                height="12"
                aria-hidden="true"
                fill="currentColor"
              >
                {paused ? (
                  <path d="M4 2.5v11l9-5.5z" />
                ) : (
                  <path d="M4 2h3v12H4zM9 2h3v12H9z" />
                )}
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
