"use client";

import { usePathname } from "next/navigation";

/** Renders children everywhere except on the given paths. */
export function HideOnPaths({ paths, children }: { paths: string[]; children: React.ReactNode }) {
  return paths.includes(usePathname()) ? null : children;
}
