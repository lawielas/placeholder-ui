"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type HTMLAttributes,
} from "react";

export type TranslateTextConfig = {
  /** Translations: a language code (BCP 47, like es or pt-BR) and its text. */
  phrases: { lang: string; text: string }[];
  as: "h1" | "h2" | "h3" | "p";
  effect: "blur" | "slide" | "cascade" | "typewriter";
  interval: number;
  languageLabel: "native" | "english" | "none";
  showPauseButton: boolean;
  align: "left" | "center";
  textColor: string;
  accentColor: string;
  fontSize: number;
};

export const translateTextDefaults: TranslateTextConfig = {
  // @pui-defaults-start
  phrases:
    [
    { lang: "en", text: "Design for every language" },
    { lang: "es", text: "Diseña para cada idioma" },
    { lang: "fr", text: "Concevez pour chaque langue" },
    { lang: "de", text: "Gestalte für jede Sprache" },
    { lang: "ja", text: "あらゆる言語のためにデザインしよう" },
    { lang: "ar", text: "صمّم لكل لغة" },
    { lang: "hi", text: "हर भाषा के लिए डिज़ाइन करें" },
    { lang: "zh", text: "为每一种语言而设计" },
    { lang: "ko", text: "모든 언어를 위해 디자인하세요" },
  ],
  as: "h2",
  effect: "blur",
  interval: 2600,
  languageLabel: "native",
  showPauseButton: true,
  align: "center",
  textColor: "#0C0A09",
  accentColor: "#6D28D9",
  fontSize: 44,
  // @pui-defaults-end
};

type TranslateTextProps = Partial<TranslateTextConfig> &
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

/** User-perceived characters, so accents and combined marks stay whole. */
function graphemes(text: string, lang: string) {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return [
      ...new Intl.Segmenter(lang, { granularity: "grapheme" }).segment(text),
    ].map((part) => part.segment);
  }
  return Array.from(text);
}

/** Words (keeping the spaces), or characters for scripts written without spaces. */
function units(text: string, lang: string) {
  return /\s/.test(text.trim()) ? text.split(/(\s+)/) : graphemes(text, lang);
}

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
  "transition-[opacity,translate,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

const LAYERS = {
  blur: {
    enter: "starting:opacity-0 starting:blur-[10px]",
    shown: "opacity-100 blur-[0px]",
    exit: "opacity-0 blur-[10px]",
  },
  slide: {
    enter: "starting:translate-y-[0.5em] starting:opacity-0",
    shown: "translate-y-0 opacity-100",
    exit: "-translate-y-[0.5em] opacity-0",
  },
  cascade: {
    enter:
      "starting:translate-y-[0.4em] starting:opacity-0 starting:blur-[6px]",
    shown: "translate-y-0 opacity-100 blur-[0px]",
    exit: "-translate-y-[0.4em] opacity-0 blur-[6px]",
  },
};

/**
 * A sentence that cycles through its translations. Every translation sits in
 * one grid cell, so the size never jumps. Screen readers hear the first
 * phrase once, in its own language; the cycling is visual. It pauses on
 * hover, has a pause button (WCAG 2.2.2) and stays still with reduced motion
 * until someone presses play.
 */
export function TranslateText({
  phrases: phrasesText = translateTextDefaults.phrases,
  as: Tag = translateTextDefaults.as,
  effect = translateTextDefaults.effect,
  interval = translateTextDefaults.interval,
  languageLabel = translateTextDefaults.languageLabel,
  showPauseButton = translateTextDefaults.showPauseButton,
  paused: pausedProp,
  align = translateTextDefaults.align,
  textColor = translateTextDefaults.textColor,
  accentColor = translateTextDefaults.accentColor,
  fontSize = translateTextDefaults.fontSize,
  className = "",
  style,
  onPointerEnter,
  onPointerLeave,
  ...props
}: TranslateTextProps) {
  const phrases = parsePhrases(phrasesText);
  const count = phrases.length;

  const reducedMotion = useReducedMotion();
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [hovering, setHovering] = useState(false);
  const [step, setStep] = useState(0);
  // Typewriter progress: which phrase is on screen and how many characters.
  const [typed, setTyped] = useState({
    index: 0,
    count: Number.POSITIVE_INFINITY,
  });

  const paused = pausedProp ?? userPaused ?? reducedMotion;
  const active = count > 0 ? step % count : 0;
  const previous = step > 0 && count > 1 ? (step - 1) % count : -1;
  const typing = effect === "typewriter" && !reducedMotion;

  const target = phrases[active];
  const targetLength = target ? graphemes(target.text, target.lang).length : 0;
  const typingDone =
    !typing || (typed.index === active && typed.count >= targetLength);

  // Advance to the next phrase.
  useEffect(() => {
    if (paused || hovering || count < 2 || !typingDone) return;
    const timer = setTimeout(() => setStep((value) => value + 1), interval);
    return () => clearTimeout(timer);
  }, [paused, hovering, count, typingDone, interval, step]);

  // Typewriter: delete the old phrase, then type the new one.
  useEffect(() => {
    if (!typing || typingDone || !target) return;
    const deleting = typed.index !== active;
    const timer = setTimeout(
      () =>
        setTyped((current) => {
          if (current.index === active)
            return { index: active, count: current.count + 1 };
          const old = phrases[current.index];
          const shown = old
            ? Math.min(current.count, graphemes(old.text, old.lang).length)
            : 0;
          return shown > 0
            ? { index: current.index, count: shown - 1 }
            : { index: active, count: 0 };
        }),
      deleting ? 28 : 55,
    );
    return () => clearTimeout(timer);
  });

  const shownIndex = typing ? typed.index : active;
  const shown = phrases[shownIndex] ?? target;
  const primary = phrases[0];

  function renderLayer(phrase: Phrase, index: number, state: "shown" | "exit") {
    const animateIn = step > 0;
    if (effect === "cascade" && animateIn) {
      const parts = units(phrase.text, phrase.lang);
      return (
        <span
          key={index}
          lang={phrase.lang}
          dir={phrase.dir}
          className="[grid-area:1/1]"
          data-phrase={state}
        >
          {parts.map((part, partIndex) =>
            /^\s+$/.test(part) ? (
              part
            ) : (
              <span
                key={partIndex}
                className={`inline-block ${MOTION} ${LAYERS.cascade.enter} ${LAYERS.cascade[state]}`}
                style={{
                  transitionDelay: `${Math.min(partIndex * 40, 600)}ms`,
                }}
              >
                {part}
              </span>
            ),
          )}
        </span>
      );
    }
    const layer = effect === "slide" ? LAYERS.slide : LAYERS.blur;
    return (
      <span
        key={index}
        lang={phrase.lang}
        dir={phrase.dir}
        data-phrase={state}
        className={`[grid-area:1/1] ${MOTION} ${animateIn ? layer.enter : ""} ${layer[state]}`}
      >
        {phrase.text}
      </span>
    );
  }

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
        className="w-full font-semibold tracking-tight [overflow-wrap:anywhere]"
        style={{ fontSize: textSize, lineHeight: 1.2 }}
      >
        {primary && (
          <span className="sr-only" lang={primary.lang} dir={primary.dir}>
            {primary.text}
          </span>
        )}
        <span
          aria-hidden="true"
          className={`grid ${effect === "slide" ? "overflow-hidden py-[0.12em]" : ""}`}
        >
          {/* Invisible copies of every phrase reserve the space of the largest. */}
          {phrases.map((phrase, index) => (
            <span
              key={`size-${index}`}
              lang={phrase.lang}
              dir={phrase.dir}
              className="invisible [grid-area:1/1]"
            >
              {phrase.text}
            </span>
          ))}
          {typing && shown ? (
            <span
              lang={shown.lang}
              dir={shown.dir}
              className="[grid-area:1/1]"
              data-phrase="shown"
            >
              {graphemes(shown.text, shown.lang).slice(0, typed.count).join("")}
              <span
                className="ms-[0.06em] inline-block h-[0.9em] w-[0.07em] translate-y-[0.1em] rounded-full"
                style={{ backgroundColor: accentColor }}
              />
            </span>
          ) : (
            <>
              {previous >= 0 &&
                previous !== active &&
                phrases[previous] &&
                renderLayer(phrases[previous], previous, "exit")}
              {target && renderLayer(target, active, "shown")}
            </>
          )}
        </span>
      </Tag>

      {count > 1 && (showPauseButton || languageLabel !== "none") && (
        <div className="flex items-center gap-2.5">
          {languageLabel !== "none" && shown && (
            <span
              aria-hidden="true"
              lang={languageLabel === "native" ? shown.lang : undefined}
              className="rounded-full px-2.5 py-1 text-xs font-semibold"
              style={{
                color: accentColor,
                backgroundColor: `color-mix(in srgb, ${accentColor} 10%, white)`,
              }}
            >
              {languageName(shown.lang, languageLabel)}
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
