import {
  BadgeShieldIcon,
  BookIcon,
  BriefcaseIcon,
  BugIcon,
  BuildingIcon,
  ClipboardIcon,
  FirstAidIcon,
  FoodIcon,
  HardHatIcon,
  LanguageIcon,
  MegaphoneIcon,
  PeopleIcon,
  ProjectIcon,
  ScreenChartIcon,
  ShieldCodeIcon,
} from "./icons";

/** Picks an icon from the category's slug, so new categories still get a sensible one. */
export function CategoryIcon({ slug, className }: { slug: string; className?: string }) {
  const props = { className, width: 28, height: 28, strokeWidth: 1.4 };
  if (/first-aid|fire|medical/.test(slug)) return <FirstAidIcon {...props} />;
  if (/food|haccp|hygiene/.test(slug)) return <FoodIcon {...props} />;
  if (/iso|audit/.test(slug)) return <ClipboardIcon {...props} />;
  if (/project|quality|six-sigma|agile/.test(slug)) return <ProjectIcon {...props} />;
  if (/cyber|cloud|it-|network/.test(slug)) return <ShieldCodeIcon {...props} />;
  if (/test/.test(slug)) return <BugIcon {...props} />;
  if (/computer|software|design/.test(slug)) return <ScreenChartIcon {...props} />;
  if (/marketing/.test(slug)) return <MegaphoneIcon {...props} />;
  if (/soft-skills|leadership|professional/.test(slug)) return <PeopleIcon {...props} />;
  if (/facility/.test(slug)) return <BuildingIcon {...props} />;
  if (/security|lifeguard/.test(slug)) return <BadgeShieldIcon {...props} />;
  if (/language|english|ielts/.test(slug)) return <LanguageIcon {...props} />;
  if (/business|finance|management/.test(slug)) return <BriefcaseIcon {...props} />;
  if (/safety|hse|construction/.test(slug)) return <HardHatIcon {...props} />;
  return <BookIcon {...props} />;
}
