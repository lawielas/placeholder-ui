"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { paletteToKit } from "../kit";
import { AUDIENCES, FEELINGS, INDUSTRIES, WIZARD_FEELINGS } from "../types";
import { BOLDNESS, matchPalettes, type Answers } from "../wizard";
import { PaletteMock, ProportionBar } from "./swatches";
import { UseKitButton } from "./use-kit-button";

type Option = { value: string; label: string; hint?: string };
type Question = {
  key: keyof Answers;
  title: string;
  help: string;
  options: Option[];
  multiple?: number;
};

const QUESTIONS: Question[] = [
  {
    key: "industry",
    title: "What are you building?",
    help: "Different fields have colors people already expect, and some to avoid.",
    options: INDUSTRIES.map((i) => ({ value: i.id, label: i.label })),
  },
  {
    key: "audience",
    title: "Who is it for?",
    help: "Children like bright, simple colors; professionals tend to trust quieter ones.",
    options: AUDIENCES.map((a) => ({ value: a.id, label: a.label })),
  },
  {
    key: "feelings",
    title: "How should it feel?",
    help: "Choose up to two. This matters most after what you're building.",
    options: WIZARD_FEELINGS.map((id) => ({
      value: id,
      label: FEELINGS.find((f) => f.id === id)!.label,
    })),
    multiple: 2,
  },
  {
    key: "boldness",
    title: "How much color?",
    help: "Quiet palettes leave room for your content; loud ones are the content.",
    options: BOLDNESS.map((b) => ({
      value: String(b.id),
      label: b.label,
      hint: b.hint,
    })),
  },
  {
    key: "mode",
    title: "Light or dark first?",
    help: "Every palette works in both; this is the one it's designed around.",
    options: [
      { value: "light", label: "Light", hint: "Light backgrounds, dark text" },
      { value: "dark", label: "Dark", hint: "Dark backgrounds, light text" },
    ],
  },
];

const option =
  "flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface p-3 transition-colors hover:border-line-strong has-[:checked]:border-accent has-[:checked]:bg-accent-soft has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent";

export function PaletteWizard() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({ feelings: [] });
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // After moving between steps, put focus on the new question (not on first load).
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step]);

  const go = (next: number) => {
    moved.current = true;
    setStep(next);
  };

  const { matches, skipped } = matchPalettes(answers);
  const done = step >= QUESTIONS.length;
  const question = QUESTIONS[step];

  const selected = (q: Question): string[] => {
    const value = answers[q.key];
    if (Array.isArray(value)) return value;
    return value === undefined ? [] : [String(value)];
  };

  function choose(q: Question, value: string, checked: boolean) {
    setAnswers((previous) => {
      if (q.key === "feelings") {
        const feelings = checked
          ? [...previous.feelings, value]
          : previous.feelings.filter((f) => f !== value);
        return { ...previous, feelings: feelings as Answers["feelings"] };
      }
      const parsed =
        q.key === "boldness" ? (Number(value) as 1 | 2 | 3) : value;
      return { ...previous, [q.key]: parsed };
    });
  }

  function clear(q: Question) {
    setAnswers((previous) =>
      q.key === "feelings"
        ? { ...previous, feelings: [] }
        : { ...previous, [q.key]: undefined },
    );
  }

  return (
    <div className="space-y-6">
      <ol aria-label="Progress" className="flex gap-1.5">
        {QUESTIONS.map((q, index) => (
          <li key={q.key} className="flex-1">
            <span
              className={`block h-1.5 rounded-full ${index < step || done ? "bg-accent" : index === step ? "bg-accent/40" : "bg-line"}`}
            />
            <span className="sr-only">
              {q.title}{" "}
              {index < step || done
                ? "(answered)"
                : index === step
                  ? "(current)"
                  : ""}
            </span>
          </li>
        ))}
      </ol>

      {!done ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            go(step + 1);
          }}
          className="space-y-5"
        >
          <fieldset className="space-y-4">
            <legend className="contents">
              <h2
                ref={heading}
                tabIndex={-1}
                className="font-display text-2xl font-semibold text-ink outline-none"
              >
                {question.title}
              </h2>
            </legend>
            <p className="text-ink-soft">
              Question {step + 1} of {QUESTIONS.length}. {question.help}
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {question.options.map((o) => {
                const isChecked = selected(question).includes(o.value);
                const full =
                  question.multiple !== undefined &&
                  selected(question).length >= question.multiple &&
                  !isChecked;
                return (
                  <label key={o.value} className={option}>
                    <input
                      type={question.multiple ? "checkbox" : "radio"}
                      name={question.key}
                      value={o.value}
                      checked={isChecked}
                      disabled={full}
                      onChange={(event) =>
                        choose(question, o.value, event.target.checked)
                      }
                      className="mt-1 accent-accent"
                    />
                    <span>
                      <span className="block font-medium text-ink">
                        {o.label}
                      </span>
                      {o.hint && (
                        <span className="block text-sm text-muted">
                          {o.hint}
                        </span>
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <p role="status" className="text-sm text-ink-soft">
            {matches.length}{" "}
            {matches.length === 1 ? "palette fits" : "palettes fit"} your
            answers so far.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => go(step - 1)}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink-soft hover:border-line-strong hover:text-ink"
              >
                Back
              </button>
            )}
            <button
              type="submit"
              className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-on-ink hover:bg-ink-soft"
            >
              {step === QUESTIONS.length - 1 ? "See my palettes" : "Next"}
            </button>
            {selected(question).length === 0 ? (
              <span className="text-sm text-muted">
                Not sure? Leave it blank and press{" "}
                {step === QUESTIONS.length - 1 ? "See my palettes" : "Next"}.
              </span>
            ) : (
              <button
                type="button"
                onClick={() => clear(question)}
                className="text-sm font-medium text-ink-soft underline underline-offset-2 hover:text-ink"
              >
                Clear answer
              </button>
            )}
          </div>
        </form>
      ) : (
        <section aria-labelledby="results" className="space-y-6">
          <div className="space-y-2">
            <h2
              id="results"
              ref={heading}
              tabIndex={-1}
              className="font-display text-2xl font-semibold text-ink outline-none"
            >
              {matches.length > 3
                ? "Your best three palettes"
                : matches.length === 1
                  ? "Your palette"
                  : "Your palettes"}
            </h2>
            <p className="text-ink-soft">
              Picked from {matches.length} that fit. Each one says which of your
              answers it matches.
            </p>
            {skipped.length > 0 && (
              <p className="rounded-lg bg-accent-soft px-3 py-2 text-sm text-accent-strong">
                No palette matched everything, so we let go of:{" "}
                {skipped.join(", ")}.
              </p>
            )}
          </div>

          <ol className="space-y-6">
            {matches.slice(0, 3).map(({ palette, reasons }, index) => (
              <li
                key={palette.slug}
                className="grid grid-cols-1 gap-5 rounded-2xl border border-line bg-surface p-5 lg:grid-cols-[1fr_minmax(0,22rem)]"
              >
                <div className="space-y-4">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-ink">
                      <span className="sr-only">Choice {index + 1}: </span>
                      {palette.name}
                    </h3>
                    <p className="text-ink-soft">{palette.description}</p>
                  </div>
                  <ProportionBar palette={palette} />
                  {reasons.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-ink">
                        Why it fits
                      </p>
                      <ul className="mt-1 list-disc pl-5 text-sm text-ink-soft">
                        {reasons.map((reason) => (
                          <li key={reason}>It {reason}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <p className="text-sm text-ink-soft">{palette.why}</p>
                  <p className="text-sm text-ink-soft">
                    <span className="font-medium text-ink">Feels:</span>{" "}
                    {palette.feelings
                      .map((f) =>
                        FEELINGS.find((x) => x.id === f)!.label.toLowerCase(),
                      )
                      .join(", ")}
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    <UseKitButton
                      kit={paletteToKit(palette)}
                      name={palette.name}
                    />
                    <Link
                      href={`/colors/brands/${palette.slug}`}
                      className="text-sm font-medium text-accent-strong underline underline-offset-2"
                    >
                      More about {palette.name}
                    </Link>
                  </div>
                </div>
                <PaletteMock palette={palette} />
              </li>
            ))}
          </ol>

          <button
            type="button"
            onClick={() => go(0)}
            className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink-soft hover:border-line-strong hover:text-ink"
          >
            Change my answers
          </button>
        </section>
      )}
    </div>
  );
}
