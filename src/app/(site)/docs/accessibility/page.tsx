import type { Metadata } from "next";
import Link from "next/link";

import { Prose } from "@/components/docs/prose";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/docs/accessibility" },
  title: "Accessibility",
  description: "What every component does for you, and what's left to you.",
};

export default function AccessibilityPage() {
  return (
    <Prose>
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">Accessibility</h1>
      <p className="text-lg text-muted">
        Components start accessible. You can change anything, so it helps to know what to keep.
      </p>

      <h2>What&apos;s built in</h2>
      <ul>
        <li>
          <strong>Keyboard.</strong> Everything you can click, you can reach and use with the keyboard, with a visible
          focus outline. Menus, tabs and dialogs use the keys people expect: arrows, Home, End and Escape.
        </li>
        <li>
          <strong>Names and announcements.</strong> Native elements come first, controls have names, and changes that
          matter are announced to screen readers.
        </li>
        <li>
          <strong>Contrast.</strong> Defaults and presets pass WCAG AA: 4.5:1 for text, 3:1 for large text and controls.
        </li>
        <li>
          <strong>Motion.</strong> Animations stop or calm down for people who ask their system for reduced motion.
        </li>
      </ul>

      <h2>While you customize</h2>
      <p>
        The studio checks contrast live and tells you which pair falls short. Components with more going on have a{" "}
        <strong>How it works</strong> button that explains what they do for people and what to preserve in the code.
      </p>

      <h2>What&apos;s left to you</h2>
      <ul>
        <li>
          <strong>Words.</strong> Labels, link text and alt text describe your content, so only you can write them.
        </li>
        <li>
          <strong>Heading levels.</strong> Check that a pasted section&apos;s headings fit the page around it.
        </li>
        <li>
          <strong>What&apos;s behind it.</strong> A component on a photo or gradient needs checking against that background.
        </li>
        <li>
          <strong>Trying it.</strong> Use your page with only a keyboard, and once with a screen reader. Automated checks
          find a part of the problems, not all of them.
        </li>
      </ul>

      <h2>How it&apos;s checked</h2>
      <p>
        Every component is scanned with axe on a light and a dark canvas, and has tests for its behavior. Both
        run on every pull request. Found something we missed?{" "}
        <a href={`${siteConfig.links.github}/issues`}>Open an issue</a>, or see{" "}
        <Link href="/docs/contributing">Contributing</Link>.
      </p>
    </Prose>
  );
}
