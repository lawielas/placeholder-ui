/**
 * Languages the translate components know by name, for the studio's
 * language picker. Any BCP 47 code still works in your own code.
 */
export const LANGUAGE_OPTIONS = [
  { value: "en", label: "English" },
  { value: "es", label: "Spanish · Español" },
  { value: "fr", label: "French · Français" },
  { value: "de", label: "German · Deutsch" },
  { value: "pt", label: "Portuguese · Português" },
  { value: "it", label: "Italian · Italiano" },
  { value: "nl", label: "Dutch · Nederlands" },
  { value: "ru", label: "Russian · Русский" },
  { value: "uk", label: "Ukrainian · Українська" },
  { value: "pl", label: "Polish · Polski" },
  { value: "tr", label: "Turkish · Türkçe" },
  { value: "el", label: "Greek · Ελληνικά" },
  { value: "sv", label: "Swedish · Svenska" },
  { value: "ar", label: "Arabic · العربية" },
  { value: "he", label: "Hebrew · עברית" },
  { value: "fa", label: "Persian · فارسی" },
  { value: "ur", label: "Urdu · اردو" },
  { value: "hi", label: "Hindi · हिन्दी" },
  { value: "bn", label: "Bengali · বাংলা" },
  { value: "pa", label: "Punjabi · ਪੰਜਾਬੀ" },
  { value: "ta", label: "Tamil · தமிழ்" },
  { value: "ja", label: "Japanese · 日本語" },
  { value: "ko", label: "Korean · 한국어" },
  { value: "zh", label: "Chinese · 中文" },
  { value: "vi", label: "Vietnamese · Tiếng Việt" },
  { value: "th", label: "Thai · ไทย" },
  { value: "id", label: "Indonesian · Bahasa Indonesia" },
  { value: "ms", label: "Malay · Bahasa Melayu" },
  { value: "fil", label: "Filipino" },
  { value: "sw", label: "Swahili · Kiswahili" },
  { value: "ha", label: "Hausa" },
  { value: "yo", label: "Yoruba · Yorùbá" },
  { value: "ig", label: "Igbo" },
  { value: "am", label: "Amharic · አማርኛ" },
];

/** The list field every translate component uses: language + text. */
export const translationFields = (textLabel = "Text") => [
  { key: "lang", label: "Language", type: "select" as const, options: LANGUAGE_OPTIONS },
  { key: "text", label: textLabel, type: "text" as const },
];
