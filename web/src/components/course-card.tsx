import Image from "next/image";
import Link from "next/link";
import { courseImage } from "@/lib/images";
import { priceLabel } from "@/lib/format";
import { MODE_LABEL, type CourseWithCategory } from "@/lib/types";
import { AwardingBadge } from "./awarding-badge";
import { ClockIcon } from "./icons";

export function coursePath(course: Pick<CourseWithCategory, "slug" | "category">) {
  return `/courses/${course.category.slug}/${course.slug}`;
}

/**
 * Course card. `compact` lays it out as a list row on phones (thumbnail beside
 * the text) so long catalogues don't need a screen of scrolling per course.
 */
export function CourseCard({ course, compact = false }: { course: CourseWithCategory; compact?: boolean }) {
  const modes = [...new Set(course.delivery_modes.map((m) => MODE_LABEL[m.mode]))];
  const price = priceLabel(course);
  const image = courseImage(course);
  const photoClass = "h-full w-full object-cover transition-transform duration-300 group-hover:scale-105";

  return (
    <Link
      href={coursePath(course)}
      className={`group flex h-full ${compact ? "gap-4 sm:flex-col sm:gap-0" : "flex-col"}`}
    >
      {/* The course's own photo, or the closest bundled stock photo */}
      <div
        className={`relative overflow-hidden rounded-lg bg-mist ${
          compact ? "aspect-square w-28 shrink-0 self-start sm:aspect-[16/10] sm:w-auto sm:self-stretch" : "aspect-[16/10]"
        }`}
      >
        {image.uploaded ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin upload of unknown size
          <img src={image.src} alt="" loading="lazy" className={photoClass} />
        ) : (
          <Image src={image.src} alt="" fill sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 100vw" className={photoClass} />
        )}
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-ink/25 via-transparent to-ink/10" />
        <div className={`absolute top-2.5 left-2.5 flex-wrap gap-1.5 ${compact ? "hidden sm:flex" : "flex"}`}>
          {course.featured && (
            <span className="rounded bg-crimson px-2 py-0.5 text-[0.65rem] font-bold tracking-wide text-white uppercase">
              Popular
            </span>
          )}
          {modes.map((m) => (
            <span
              key={m}
              className="rounded bg-white/95 px-2 py-0.5 text-[0.65rem] font-bold tracking-wide text-ink uppercase"
            >
              {m}
            </span>
          ))}
        </div>
        {course.awarding && (
          <span className={`absolute right-2.5 bottom-2.5 ${compact ? "hidden sm:block" : ""}`}>
            <AwardingBadge awarding={course.awarding} className="shadow-sm" />
          </span>
        )}
      </div>

      <div className={`flex min-w-0 flex-1 flex-col ${compact ? "sm:pt-3.5" : "pt-3.5"}`}>
        <p className="text-xs font-medium text-brand">
          {course.category.name}
          {compact && course.awarding && (
            <span className="text-ink-soft sm:hidden"> · {course.awarding.short}</span>
          )}
        </p>
        <h3 className={`mt-1 text-[0.95rem] leading-snug font-semibold group-hover:text-brand ${compact ? "line-clamp-3 sm:line-clamp-2" : "line-clamp-2"}`}>
          {course.title}
        </h3>
        {course.duration && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-soft">
            <ClockIcon width={13} height={13} />
            {course.duration}
          </p>
        )}
        <p className={`mt-auto pt-2.5 text-sm font-bold ${price === "On request" ? "text-ink-soft" : "text-crimson"}`}>
          {price === "On request" ? "Fee on request" : price}
        </p>
      </div>
    </Link>
  );
}
