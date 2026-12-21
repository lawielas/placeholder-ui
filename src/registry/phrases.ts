import { z } from "zod";

import { listOf, requiredText } from "./shared/schema";

/** A BCP 47 language tag like en, pt-BR or zh-Hant. */
export const LANGUAGE_TAG = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/;

/** Schema for a list of translations, `min` to `max` rows. */
export function phraseList(min: number, max: number, maxLength = 120) {
  return listOf(
    z
      .object({
        lang: z.string().trim().regex(LANGUAGE_TAG, "Use a language code like es or pt-BR."),
        text: requiredText(maxLength, "Write the translation."),
      })
      .strict(),
    min,
    max,
    "translation",
  );
}
