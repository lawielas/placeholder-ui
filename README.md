# PlaceholderUI

**[placeholderui.dev](https://placeholderui.dev)**

**The open-source component studio.** Find a React component, customize it
visually, and copy clean TSX or JSX into your app. No package to install, no
runtime to keep updated: the code is yours.

## Why

- **You own the code.** Components are copied into your project, not imported
  from a library.
- **Zero runtime dependencies.** Exported components need React and Tailwind
  CSS, nothing else.
- **What you see is what you copy.** The studio preview and the exported code
  come from the same source file, and CI proves they render identically.
- **Accessible by default.** Semantic HTML, keyboard support, visible focus,
  reduced-motion handling and a live WCAG contrast checker.
- **Your brand on every component.** Set a brand kit once (light and dark
  colors, a corner radius, and heading and body fonts) and every component,
  in the gallery and the studio, uses it. It lives in your browser, shares by link, and exports as
  CSS variables or a `.json` file. Failing contrast is fixed in one click,
  keeping your hue.
- **Edit content like content.** Lists (tabs, FAQ questions, pricing plans,
  footer links, chart data) are rows you add, remove and reorder, not
  comma-separated text. Icons come from a searchable picker of about 2,200
  [Lucide](https://lucide.dev) icons, and only the ones you pick go into your
  code.
- **Your logo, not ours.** Blocks with a brand show a sample "Acme" mark until
  you upload your logo (PNG, JPEG, WebP or SVG, up to 64 KB); it goes into the
  copied code with no hosting needed.
- **Colors with reasons.** The [Colors](https://placeholderui.dev/colors)
  section has 111 named colors, each with shades, copyable values (HEX, RGB,
  HSL, OKLCH, CSS, Tailwind), readable text pairings, colors that go with it
  and what it tends to make people feel, including how meanings change across
  cultures. 54 brand palettes say how much of each color to use (60-30-10)
  and why the colors work together, and show it on real components in light
  and dark. Not sure where to start? A five-question wizard narrows the
  palettes and explains each pick. The
  [playground](https://placeholderui.dev/colors/playground) lets you choose
  your own base, support, accent and text colors, suggests matches for each
  role, shows what your choices mean for accessibility with one-click fixes,
  and previews them on real components before they become your brand kit.
  Every color page has a **Customize** button that starts the playground
  from that color. It's a curated registry, no AI, and every pairing is
  tested against WCAG AA.
- **Fonts with reasons.** The [Fonts](https://placeholderui.dev/fonts) section
  describes 48 free typefaces: how each one feels, the jobs it does well
  (headings, body text, code), how it reads at small sizes and where to avoid
  it, with a specimen and install steps for Next.js, Vite or a plain link.
  24 [pairings](https://placeholderui.dev/fonts/pairings) say why a heading
  and a body font work together. Fonts are matched to colors by feeling:
  every palette page suggests two pairings and sets its live samples in the
  one you choose, and the playground suggests fonts for the colors you pick.
  Every font is self-hosted, so visitors never contact Google.
- **Find anything.** ⌘K or Ctrl+K searches components, colors (by name, feeling
  or hex), palettes, fonts, pairings and docs.
- **Light and dark.** The site follows your system's theme, or the one you
  choose. Component previews keep a canvas of their own.
- **Know what to keep.** Complex components have a **How it works** button
  with an illustrated walkthrough of what they do for people (focus,
  announcements, inert content, layout), so you know what to preserve when
  you change the code.

## Using a component

1. Open a component on the website and tune it in the studio.
2. Copy the code (TSX or JSX) or download the file.
3. Paste it into your project, for example `components/ui/gradient-button.tsx`.

Using the shadcn CLI? The **Install** tab next to the code gives you one command
that adds the file with the settings you chose:

```bash
npx shadcn@latest add "https://placeholderui.dev/r/gradient-button.json?label=Buy+now"
```

[Docs: command line](https://placeholderui.dev/docs/cli)

Requirements: React 18 or newer and Tailwind CSS v4. Components that use
hooks or event handlers start with `"use client"` for the Next.js App Router.
Studio links are shareable: the URL keeps your customizations.

## Components

118 components across blocks, elements, buttons, cards, forms, navigation,
feedback, overlays, text, charts and backgrounds. Blocks are whole page sections in one
file that lay out by their own width with container queries: a landing page
hero, a feature grid, testimonials, a pricing section with a monthly/yearly
switch, an FAQ on native details elements, a site footer, a sign-in and
sign-up form with an animated switch and inline errors, an account settings
panel, and a dashboard overview with
stats, a chart and an activity feed. Also
accessible animated charts (bar,
line/area, donut and sparkline, with keyboard access and data tables), badges, avatars
and avatar groups, a timeline, a usage meter, empty states, a details list, keyboard keys, status
indicators, a sun-to-moon theme toggle, a typing indicator, emoji ratings, a
coupon card, sparkle text, "thinking" text with a traveling pulse, a ⌘K
command palette, an app sidebar that folds to an icon rail, a mega menu top
nav with panels of links, overlays (a modal dialog with a safe
confirm-before-deleting mode, a drawer from any edge that becomes a draggable
bottom sheet, a dropdown menu and a right-click context menu with checkbox
items and submenus, a popover with a quick form, and a profile hover card;
all trap or return focus, close with Escape and work from the keyboard),
an accordion, a glassmorphism
card, 3D tilt and flip cards, a before/after compare slider, a two-thumb range
slider, color swatches, a countdown, a notification bell, waves, a magnifying
dock, confetti, ripple and neon buttons, hold-to-confirm and upload-progress
buttons, an expanding search bar, toasts, a progress ring, aurora, mesh and
flowing gradients, a starfield, glassmorphism backgrounds (frosted glass over
drifting orbs, and a wall of glass tiles), gooey lava-lamp blobs, light rays,
an interactive particle network, ripple rings, bokeh lights, repeating SVG
patterns, scramble, reveal and typewriter text, a marquee,
multilingual text that animates between translations, an OTP input, a
password strength meter, accessible tabs, a searchable select, a date picker
with a calendar, a sortable and searchable data table, a carousel, pagination,
a file dropzone, radio cards and an auto-growing textarea.

## For tools

- `/r/<slug>.json`: a component in the shadcn registry format; settings go in the
  query. `/r/registry.json` lists them all.
- `/llms.txt`: a plain-text guide to the site for AI assistants.

## Development

Requires Node.js 22.18+ (CI uses 24) and pnpm.

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `pnpm dev` | Builds the registry and starts the dev server |
| `pnpm test` | Unit, component, registry and export tests (Vitest) |
| `pnpm test:exports` | Exports every component into clean Vite and Next.js apps and builds them |
| `pnpm test:e2e` | End-to-end and axe accessibility tests (Playwright, 3 browsers) |
| `pnpm lint` / `pnpm typecheck` | ESLint and TypeScript |
| `pnpm component:create <slug> --category <id>` | Scaffold a new component |

First-time Playwright setup: `pnpm exec playwright install chromium firefox webkit`.

## Deploying

The site is static apart from the studio's client-side features, so it
scales on a CDN. On **Vercel**: import the repo (framework: Next.js, build
command `pnpm build`, Node 24), use `main` as the production branch, and set:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Your public URL, e.g. `https://ui.example.com` (optional: defaults to the Vercel production URL) |

Preview deployments get their own URL, are excluded from search engines, and
`robots.txt` blocks them. Security headers are set in `next.config.ts`.

## How it works

```
src/registry/components/<slug>/
  component.tsx   the component: one source for preview and export
  registry.ts     metadata, Zod schema, controls, presets, contrast pairs
```

- `scripts/build-registry.mts` validates every component (imports, markers,
  ids) and generates the registry index plus TSX/JSX export sources.
- **Shared parts** (`src/registry/shared/parts/`) such as the section header,
  icon and logo are written once and used by every block. The build inlines
  just the parts a component uses into its exported file, so copied code
  still stands alone with only React.
- The **studio** renders controls from the schema, previews the component in
  an isolated iframe, and generates code by replacing the marked defaults
  block with your validated values.
- **Quality gates** in CI: every export must compile standalone, render
  identically to the preview, build in clean Vite and Next.js apps, keep its
  Tailwind utilities, pass WCAG AA contrast for defaults and presets, and
  have no serious axe violations.

## Contributing

New components are very welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md),
then run `pnpm component:create my-component --category cards` to start.

## Credits

Icons in the studio's picker are from [Lucide](https://lucide.dev)
(ISC license).
