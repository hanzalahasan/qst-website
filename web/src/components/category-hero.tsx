import type { Awarding } from "@/lib/awarding";
import type { Category } from "@/lib/types";
import { AwardingBadge } from "./awarding-badge";
import { CategoryIcon } from "./category-icon";
import { Breadcrumbs } from "./page-header";

/**
 * Category page header. With a photo uploaded under Admin → Categories the
 * photo fills the background behind a dark gradient; without one it uses a
 * light design of soft brand-colour glows, a dot pattern and the category icon.
 */
export function CategoryHero({
  category,
  courseCount,
  bodies,
}: {
  category: Category;
  courseCount: number;
  bodies: Awarding[];
}) {
  const photo = category.hero_image_url;
  const dark = Boolean(photo);

  return (
    <header className={`relative isolate overflow-hidden ${dark ? "bg-ink text-white" : "bg-mist"}`}>
      {photo ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- admin upload of unknown size */}
          <img src={photo} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-linear-to-r from-ink/95 via-ink/80 to-ink/35"
          />
        </>
      ) : (
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="absolute -top-32 -right-24 h-96 w-96 rounded-full bg-brand/10 blur-3xl" />
          <div className="absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-crimson/5 blur-3xl" />
          <div className="dot-grid absolute inset-y-0 right-0 w-1/2 opacity-50 [mask-image:linear-gradient(to_left,black,transparent)]" />
          {/* Category icon in rings, on wide screens */}
          <div className="absolute top-1/2 right-[8%] hidden -translate-y-1/2 lg:block">
            <div className="flex h-64 w-64 items-center justify-center rounded-full border border-brand/10">
              <div className="flex h-44 w-44 items-center justify-center rounded-full border border-brand/15 bg-white/70 shadow-[0_20px_60px_rgba(31,79,168,0.12)] backdrop-blur-sm">
                <CategoryIcon slug={category.slug} className="h-20 w-20 text-brand" />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="container-page pt-5 pb-10 sm:pt-6 sm:pb-14 lg:min-h-[19rem]">
        <Breadcrumbs
          items={[{ label: "Courses", href: "/courses" }, { label: category.name }]}
          className={dark ? "text-white/75" : "text-ink-soft"}
        />
        <div className="mt-6 flex items-center gap-3">
          {!dark && (
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm ring-1 ring-ink/5 lg:hidden">
              <CategoryIcon slug={category.slug} className="h-6 w-6 text-brand" />
            </span>
          )}
          <p className={`eyebrow ${dark ? "text-gold" : ""}`}>Courses</p>
        </div>
        <h1 className={`h-display mt-3 max-w-2xl ${dark ? "text-white" : ""}`}>{category.name}</h1>
        <div className="rule mt-5" />
        {category.description && (
          <p className={`mt-5 max-w-xl text-[0.95rem] leading-7 ${dark ? "text-white/85" : "text-ink-soft"}`}>
            {category.description}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
          <span
            className={`rounded-full px-3.5 py-1.5 font-semibold ${
              dark ? "bg-white/15 text-white ring-1 ring-white/20" : "bg-white text-ink shadow-sm ring-1 ring-ink/5"
            }`}
          >
            {courseCount} {courseCount === 1 ? "course" : "courses"}
          </span>
          {bodies.length > 0 && (
            <span className="flex flex-wrap items-center gap-2">
              <span className={dark ? "text-white/75" : "text-ink-soft"}>Certified by</span>
              {bodies.map((b) => (
                <AwardingBadge key={b.short} awarding={b} />
              ))}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
