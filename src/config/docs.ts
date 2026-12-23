/** Docs pages, in reading order: the docs navigation, sitemap and search use this list. */
export const docsPages = [
  { href: "/docs", label: "Overview", description: "How PlaceholderUI works and the ideas behind it." },
  { href: "/docs/getting-started", label: "Getting started", description: "Add your first customized component to a React app." },
  { href: "/docs/cli", label: "Command line", description: "Install a component, with your settings, using the shadcn CLI." },
  { href: "/docs/brand-kit", label: "Brand kit", description: "Put your colors, fonts and corners on every component at once." },
  { href: "/docs/fonts", label: "Fonts", description: "Load a font with Next.js, Vite or a link tag." },
  { href: "/docs/accessibility", label: "Accessibility", description: "What every component does for you, and what's left to you." },
  { href: "/docs/contributing", label: "Contributing", description: "Build a component for the library." },
] as const;
