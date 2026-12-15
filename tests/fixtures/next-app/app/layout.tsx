import type { ReactNode } from "react";

import "./globals.css";

export const metadata = { title: "PlaceholderUI export fixture (Next.js + TSX)" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
