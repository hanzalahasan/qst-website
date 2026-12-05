import { BookIcon, ClipboardIcon, FirstAidIcon, FoodIcon, HardHatIcon } from "./icons";

/** Picks an icon from the category's slug, so new categories still get a sensible one. */
export function CategoryIcon({ slug, className }: { slug: string; className?: string }) {
  const props = { className, width: 28, height: 28, strokeWidth: 1.4 };
  if (/first-aid|fire|medical/.test(slug)) return <FirstAidIcon {...props} />;
  if (/food|haccp|hygiene/.test(slug)) return <FoodIcon {...props} />;
  if (/iso|audit|management/.test(slug)) return <ClipboardIcon {...props} />;
  if (/safety|hse|construction/.test(slug)) return <HardHatIcon {...props} />;
  return <BookIcon {...props} />;
}
