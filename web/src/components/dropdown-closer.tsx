"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * The header menus are native <details> elements, so they open and close
 * without JavaScript. Native disclosures only close from their own toggle,
 * so this closes any open `details[data-dropdown]` when the visitor taps
 * outside it, presses Escape, picks a link inside it, or changes page.
 */
export function DropdownCloser() {
  const pathname = usePathname();

  useEffect(() => {
    const openMenus = () => document.querySelectorAll<HTMLDetailsElement>("details[data-dropdown][open]");

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      openMenus().forEach((menu) => {
        if (!menu.contains(target)) menu.open = false;
      });
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      openMenus().forEach((menu) => {
        menu.open = false;
        menu.querySelector("summary")?.focus();
      });
    };
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest("a");
      const menu = link?.closest<HTMLDetailsElement>("details[data-dropdown]");
      if (menu) menu.open = false;
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onClick);
    };
  }, []);

  // Close everything after navigation (back/forward, or links outside a menu)
  useEffect(() => {
    document.querySelectorAll<HTMLDetailsElement>("details[data-dropdown][open]").forEach((menu) => {
      menu.open = false;
    });
  }, [pathname]);

  return null;
}
