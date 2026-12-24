"use client";

import Link from "next/link";
import { useState } from "react";

import { kitFonts } from "@/studio/brand-kit";
import { setBrandKit, useBrandKit } from "@/studio/brand-kit-store";

/** Put one typeface in the brand kit, for headings or for body text. */
export function UseTypefaceButtons({ id, name, body }: { id: string; name: string; body: boolean }) {
  const { kit } = useBrandKit();
  const [applied, setApplied] = useState("");

  function use(role: "heading" | "body") {
    setBrandKit({ kit: { ...kit, fonts: { ...kitFonts(kit), [role]: id } }, enabled: true });
    setApplied(`${name} is your brand kit's ${role === "heading" ? "heading" : "body"} font.`);
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => use("heading")}
          className="rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-on-ink transition-colors hover:bg-ink-soft"
        >
          Use for headings
        </button>
        {body && (
          <button
            type="button"
            onClick={() => use("body")}
            className="rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-line-strong"
          >
            Use for body text
          </button>
        )}
      </div>
      <p role="status" className="text-sm text-ink-soft">
        {applied && (
          <>
            {applied}{" "}
            <Link href="/components" className="font-medium text-accent-strong underline underline-offset-2">
              See it on every component
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
