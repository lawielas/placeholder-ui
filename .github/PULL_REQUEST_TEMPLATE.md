## What does this change?

<!-- A short description. Link related issues with "Closes #123". -->

## Type

- [ ] New component
- [ ] Component fix or improvement
- [ ] Studio / website
- [ ] Docs or tooling

## Component checklist

<!-- For new or changed components. Delete if not relevant. -->

- [ ] Only imports from `react`; no undocumented dependencies
- [ ] Every config value has a control and works in the studio
- [ ] Static Tailwind classes only (dynamic values via `style` or CSS variables)
- [ ] `"use client"` and `clientComponent` set correctly
- [ ] Keyboard accessible with visible focus
- [ ] Respects reduced motion
- [ ] Contrast pairs declared; defaults and presets pass WCAG AA
- [ ] Looks right on light and dark canvases and at mobile width
- [ ] Behavior tests in `component.test.tsx`

## Checks

- [ ] `pnpm lint && pnpm typecheck`
- [ ] `pnpm test`
- [ ] `pnpm test:exports`
- [ ] `pnpm test:e2e`

## Screenshots

<!-- For visual changes: before/after or the new component in the studio. -->
