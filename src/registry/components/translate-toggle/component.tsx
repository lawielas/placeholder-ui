"use client";

import { useState, type HTMLAttributes } from "react";

export type TranslateToggleConfig = {
  /** Translations: a language code (BCP 47, like es or pt-BR) and its text. */
  phrases: { lang: string; text: string }[];
  as: "h1" | "h2" | "h3" | "p";
  groupLabel: string;
  buttonLabel: "native" | "english" | "code";
  effect: "blur" | "slide" | "cascade";
  align: "left" | "center";
  textColor: string;
  accentColor: string;
  buttonTextColor: string;
  fontSize: number;
};

export const translateToggleDefaults: TranslateToggleConfig = {
  // @pui-defaults-start
  phrases:
    [
    { lang: "en", text: "Good design speaks every language." },
    { lang: "es", text: "El buen diseño habla todos los idiomas." },
    { lang: "fr", text: "Le bon design parle toutes les langues." },
    { lang: "ja", text: "良いデザインはあらゆる言語を話す。" },
    { lang: "ar", text: "التصميم الجيد يتحدث كل اللغات." },
    { lang: "hi", text: "अच्छा डिज़ाइन हर भाषा बोलता है।" },
  ],
  as: "h2",
  groupLabel: "Choose a language",
  buttonLabel: "native",
  effect: "cascade",
  align: "center",
  textColor: "#0C0A09",
  accentColor: "#6D28D9",
  buttonTextColor: "#FFFFFF",
  fontSize: 36,
  // @pui-defaults-end
};

type TranslateToggleProps = Partial<TranslateToggleConfig> & HTMLAttributes<HTMLDivElement>;

type Phrase = { lang: string; dir: "ltr" | "rtl"; text: string };

const RTL_LANGUAGES = new Set(["ar", "he", "fa", "ur", "ps", "sd", "yi", "dv", "ug", "ckb"]);

// [native name, English name]. Other codes fall back to the code itself.
const LANGUAGE_NAMES: Record<string, [string, string]> = {
  en: ["English", "English"], es: ["Español", "Spanish"], fr: ["Français", "French"],
  de: ["Deutsch", "German"], pt: ["Português", "Portuguese"], it: ["Italiano", "Italian"],
  nl: ["Nederlands", "Dutch"], ru: ["Русский", "Russian"], uk: ["Українська", "Ukrainian"],
  pl: ["Polski", "Polish"], tr: ["Türkçe", "Turkish"], el: ["Ελληνικά", "Greek"],
  sv: ["Svenska", "Swedish"], ar: ["العربية", "Arabic"], he: ["עברית", "Hebrew"],
  fa: ["فارسی", "Persian"], ur: ["اردو", "Urdu"], hi: ["हिन्दी", "Hindi"],
  bn: ["বাংলা", "Bengali"], pa: ["ਪੰਜਾਬੀ", "Punjabi"], ta: ["தமிழ்", "Tamil"],
  ja: ["日本語", "Japanese"], ko: ["한국어", "Korean"], zh: ["中文", "Chinese"],
  vi: ["Tiếng Việt", "Vietnamese"], th: ["ไทย", "Thai"], id: ["Bahasa Indonesia", "Indonesian"],
  ms: ["Bahasa Melayu", "Malay"], fil: ["Filipino", "Filipino"], sw: ["Kiswahili", "Swahili"],
  ha: ["Hausa", "Hausa"], yo: ["Yorùbá", "Yoruba"], ig: ["Igbo", "Igbo"], am: ["አማርኛ", "Amharic"],
};

/** Tag each translation with its direction (Arabic, Hebrew… read right to left). */
function parsePhrases(source: { lang: string; text: string }[]): Phrase[] {
  return source.flatMap(({ lang, text }) => {
    if (!lang.trim() || !text.trim()) return [];
    const base = lang.trim().split("-")[0].toLowerCase();
    return [{ lang: lang.trim(), dir: RTL_LANGUAGES.has(base) ? "rtl" : "ltr", text: text.trim() }];
  });
}

function languageName(lang: string, style: "native" | "english" | "code") {
  if (style === "code") return lang.toUpperCase();
  const names = LANGUAGE_NAMES[lang.split("-")[0].toLowerCase()];
  return names ? names[style === "native" ? 0 : 1] : lang;
}

/** Words (keeping the spaces), or characters for scripts written without spaces. */
function units(text: string, lang: string) {
  if (/\s/.test(text.trim())) return text.split(/(\s+)/);
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return [...new Intl.Segmenter(lang, { granularity: "grapheme" }).segment(text)].map((part) => part.segment);
  }
  return Array.from(text);
}

const MOTION = "transition-[opacity,translate,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

const LAYERS = {
  blur: { enter: "starting:opacity-0 starting:blur-[10px]", shown: "opacity-100 blur-[0px]", exit: "opacity-0 blur-[10px]" },
  slide: { enter: "starting:translate-y-[0.5em] starting:opacity-0", shown: "translate-y-0 opacity-100", exit: "-translate-y-[0.5em] opacity-0" },
  cascade: {
    enter: "starting:translate-y-[0.4em] starting:opacity-0 starting:blur-[6px]",
    shown: "translate-y-0 opacity-100 blur-[0px]",
    exit: "-translate-y-[0.4em] opacity-0 blur-[6px]",
  },
};

/**
 * A sentence with language buttons. Choosing one animates the sentence into
 * that translation. Nothing moves on its own. The buttons are a labelled
 * group of toggle buttons (aria-pressed), each named in its own language
 * with lang set, and a polite live region reads the new sentence aloud in
 * the right voice.
 */
export function TranslateToggle({
  phrases: phrasesText = translateToggleDefaults.phrases,
  as: Tag = translateToggleDefaults.as,
  groupLabel = translateToggleDefaults.groupLabel,
  buttonLabel = translateToggleDefaults.buttonLabel,
  effect = translateToggleDefaults.effect,
  align = translateToggleDefaults.align,
  textColor = translateToggleDefaults.textColor,
  accentColor = translateToggleDefaults.accentColor,
  buttonTextColor = translateToggleDefaults.buttonTextColor,
  fontSize = translateToggleDefaults.fontSize,
  className = "",
  style,
  ...props
}: TranslateToggleProps) {
  const phrases = parsePhrases(phrasesText);
  const [selection, setSelection] = useState({ active: 0, previous: -1, changed: false });

  const active = selection.active < phrases.length ? selection.active : 0;
  const previous = selection.previous < phrases.length ? selection.previous : -1;
  const current = phrases[active];

  function choose(index: number) {
    if (index === active) return;
    setSelection({ active: index, previous: active, changed: true });
  }

  function renderLayer(phrase: Phrase, index: number, state: "shown" | "exit") {
    const animateIn = selection.changed;
    if (effect === "cascade" && animateIn) {
      return (
        <span key={index} lang={phrase.lang} dir={phrase.dir} className="[grid-area:1/1]" data-phrase={state}>
          {units(phrase.text, phrase.lang).map((part, partIndex) =>
            /^\s+$/.test(part) ? (
              part
            ) : (
              <span
                key={partIndex}
                className={`inline-block ${MOTION} ${LAYERS.cascade.enter} ${LAYERS.cascade[state]}`}
                style={{ transitionDelay: `${Math.min(partIndex * 40, 600)}ms` }}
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

  return (
    <div
      {...props}
      className={`flex flex-col gap-5 ${align === "center" ? "items-center text-center" : "items-start text-left"} ${className}`}
      style={{ color: textColor, ...style }}
    >
      <Tag className="w-full font-semibold tracking-tight" style={{ fontSize, lineHeight: 1.25 }}>
        {current && (
          <span className="sr-only" lang={current.lang} dir={current.dir}>
            {current.text}
          </span>
        )}
        <span aria-hidden="true" className={`grid ${effect === "slide" ? "overflow-hidden py-[0.12em]" : ""}`}>
          {/* Invisible copies of every phrase reserve the space of the largest. */}
          {phrases.map((phrase, index) => (
            <span key={`size-${index}`} lang={phrase.lang} dir={phrase.dir} className="invisible [grid-area:1/1]">
              {phrase.text}
            </span>
          ))}
          {previous >= 0 && previous !== active && phrases[previous] && renderLayer(phrases[previous], previous, "exit")}
          {current && renderLayer(current, active, "shown")}
        </span>
      </Tag>

      {phrases.length > 1 && (
        <div
          role="group"
          aria-label={groupLabel}
          className={`flex flex-wrap gap-1.5 ${align === "center" ? "justify-center" : "justify-start"}`}
        >
          {phrases.map((phrase, index) => {
            const selected = index === active;
            return (
              <button
                key={`${phrase.lang}-${index}`}
                type="button"
                aria-pressed={selected}
                lang={buttonLabel === "native" ? phrase.lang : undefined}
                dir={buttonLabel === "native" ? phrase.dir : undefined}
                onClick={() => choose(index)}
                className="min-h-9 cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: selected ? accentColor : "transparent",
                  borderColor: selected ? accentColor : `color-mix(in srgb, ${textColor} 18%, transparent)`,
                  color: selected ? buttonTextColor : textColor,
                  outlineColor: accentColor,
                }}
              >
                {languageName(phrase.lang, buttonLabel)}
              </button>
            );
          })}
        </div>
      )}

      {/* Announces each new translation, in its own language, after a choice. */}
      <p aria-live="polite" className="sr-only">
        {selection.changed && current && (
          <span lang={current.lang} dir={current.dir}>
            {current.text}
          </span>
        )}
      </p>
    </div>
  );
}
