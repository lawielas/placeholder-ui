# Contributing to PlaceholderUI

Thanks for helping! Most contributions are new components, so this guide
focuses on those. Bug fixes and improvements follow the same flow.

## Setup

```bash
git clone https://github.com/<you>/placeholder-ui
cd placeholder-ui
pnpm install
pnpm exec playwright install chromium firefox webkit   # for e2e tests
pnpm dev
```

Node.js 22.18+ and pnpm are required.

## Adding a component

```bash
pnpm component:create pricing-card --category cards
```

Categories: `blocks`, `elements`, `buttons`, `cards`, `forms`, `navigation`,
`feedback`, `overlays`, `text`, `charts`, `backgrounds`. The scaffold already passes every check, so you can open
`/components/pricing-card` right away and build from there.

Each component is two files:

- **`component.tsx`**: the component. It is both what the studio previews and
  what users copy, so write it as code you'd be happy to paste into an app.
- **`registry.ts`**: name, description, category, tags, the Zod `schema`,
  studio `controls`, `presets` and `contrastPairs`.

### Rules for `component.tsx`

1. **Import only from `react`.** No `@/` aliases, no extra packages.
2. **Keep the defaults markers.** The `// @pui-defaults-start` and
   `// @pui-defaults-end` comments wrap the defaults object; the exporter
   replaces what's between them with the user's values.
3. **Static Tailwind classes only.** Never build class names from values
   (`` `bg-[${color}]` ``): Tailwind can't see them. Pass dynamic values with
   `style` or CSS variables (`bg-[var(--my-color)]`).
4. **Client components:** if you use hooks or event handlers, put
   `"use client"` at the top and set `clientComponent: true`. A Next.js build
   in CI catches mistakes here.
5. **Accessibility:** native elements first, visible focus, full keyboard
   support, `motion-reduce:` variants or a `prefers-reduced-motion` check for
   animation, and labels for anything that isn't text.
6. Accept the usual props (`className`, `style`, native attributes) and let
   `children` override text where it makes sense.

### Rules for `registry.ts`

- Every config key has exactly one control, and slider/number `min`/`max`
  match the schema.
- Presets must pass the schema.
- Declare `contrastPairs` for text and important UI colors. Defaults and
  presets must pass WCAG AA.
- Use `visibleWhen` to hide controls that don't apply (for example, duration
  when animation is off).

## Checks

Run these before opening a pull request. CI runs them all.

```bash
pnpm lint && pnpm typecheck
pnpm test           # includes registry contract, export and contrast checks
pnpm test:exports   # builds your component in clean Vite and Next.js apps
pnpm test:e2e       # journeys, keyboard and axe accessibility scans
```

The registry and export tests cover every component automatically. Add
behavior tests in `component.test.tsx` (roles, keyboard, states).

## Pull requests

1. Branch from `develop`: `git checkout -b feat/pricing-card`.
2. Use [Conventional Commits](https://www.conventionalcommits.org/), e.g.
   `feat(registry): add pricing card`.
3. Open the pull request against `develop` and fill in the checklist.
4. A maintainer reviews it. Releases go from `develop` to `main`.

## Code of conduct

This project follows our [Code of Conduct](CODE_OF_CONDUCT.md). By taking
part, you agree to uphold it.
