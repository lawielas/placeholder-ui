import { type RefObject, useEffect } from "react";

/**
 * Picks up what people typed before the page finished loading. The browser
 * keeps their text in the field, but React didn't see it being typed, so the
 * results would ignore it until the text changed.
 */
export function useEarlyText(ref: RefObject<HTMLInputElement | null>, onText: (text: string) => void) {
  useEffect(() => {
    if (ref.current?.value) onText(ref.current.value);
    // Only once, as the page comes alive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
