import { describe, expect, it } from "vitest";
import { z } from "zod";

import { validationMessage } from "./validation-message";

/** Run a real Zod schema so the mapping stays in sync with Zod's issue shapes. */
function messageFor(schema: z.ZodType, value: unknown, unit?: string) {
  const result = schema.safeParse(value);
  if (result.success) throw new Error("expected a validation error");
  return validationMessage(result.error.issues[0], unit);
}

describe("validationMessage", () => {
  it("explains string length limits", () => {
    expect(messageFor(z.string().min(1), "")).toBe("This can't be empty.");
    expect(messageFor(z.string().min(3), "a")).toBe("Use at least 3 characters.");
    expect(messageFor(z.string().max(5), "too long")).toBe("Use at most 5 characters.");
  });

  it("explains number ranges with units", () => {
    expect(messageFor(z.number().min(12), 4, "px")).toBe("Minimum is 12px.");
    expect(messageFor(z.number().max(24), 30, "px")).toBe("Maximum is 24px.");
  });

  it("explains integer and type errors", () => {
    expect(messageFor(z.number().int(), 1.5)).toBe("Use a whole number.");
    expect(messageFor(z.number(), "1")).toBe("Enter a number.");
  });

  it("explains format errors", () => {
    expect(messageFor(z.string().regex(/^#[0-9a-f]{6}$/i), "red")).toBe(
      "This format isn't valid.",
    );
  });
});
