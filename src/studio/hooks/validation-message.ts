import type { ValidationIssue } from "@/registry/types";

/** Turn a schema issue into a short message a person can act on. */
export function validationMessage(issue: ValidationIssue, unit = ""): string {
  const { code, origin, minimum, maximum, expected } = issue;

  if (code === "too_small" && origin === "string") {
    return minimum === 1
      ? "This can't be empty."
      : `Use at least ${String(minimum)} characters.`;
  }
  if (code === "too_big" && origin === "string") {
    return `Use at most ${String(maximum)} characters.`;
  }
  // Lists carry their own wording ("Add at least 2 tabs.").
  if (origin === "array") return issue.message;
  if (code === "too_small") return `Minimum is ${String(minimum)}${unit}.`;
  if (code === "too_big") return `Maximum is ${String(maximum)}${unit}.`;
  if (code === "invalid_type" && expected === "int") return "Use a whole number.";
  if (code === "invalid_type" && expected === "number") return "Enter a number.";
  if (code === "invalid_format") return "This format isn't valid.";

  return issue.message;
}
