"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * A navigation link that knows where you are: aria-current="page" on the page
 * itself, "true" on a section when you're somewhere inside it. Style the
 * state with `aria-[current]:`.
 */
export function NavLink({
  href,
  exact = false,
  className,
  onClick,
  children,
}: {
  href: string;
  /** Only match the page itself, not pages under it. */
  exact?: boolean;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const current = pathname === href ? "page" : !exact && pathname.startsWith(`${href}/`) ? "true" : undefined;
  return (
    <Link href={href} aria-current={current} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
