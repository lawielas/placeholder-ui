import { z } from "zod";

/** One "language: text" line, e.g. "es: Hola". Codes are BCP 47 tags like en, pt-BR or zh-Hant. */
export const PHRASE_LINE = /^\s*[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*\s*:\s*\S.{0,119}$/;

/** Schema for a multiline list of translations, `min` to `max` lines. */
export function phraseList(min: number, max: number, maxLength = 120) {
  const line = new RegExp(PHRASE_LINE.source.replace("119", String(maxLength - 1)));
  return z
    .string()
    .max(2000)
    .refine(
      (value) => {
        const lines = value.split("\n").filter((entry) => entry.trim());
        return lines.length >= min && lines.length <= max && lines.every((entry) => line.test(entry));
      },
      `Write ${min} to ${max} lines as "language: text", e.g. "es: Hola". Each text can be up to ${maxLength} characters.`,
    );
}
