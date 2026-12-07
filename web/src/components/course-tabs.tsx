"use client";

import { useState } from "react";
import type { Category, CourseWithCategory } from "@/lib/types";
import { CourseCard } from "./course-card";

/** Course grid with a tab per category, like "Students are viewing" lists. */
export function CourseTabs({
  courses,
  categories,
}: {
  courses: CourseWithCategory[];
  categories: Category[];
}) {
  const [active, setActive] = useState<string | null>(null);
  const tabs = categories.filter((cat) => courses.some((c) => c.category_id === cat.id));
  const shown = (active ? courses.filter((c) => c.category_id === active) : courses).slice(0, 8);

  const tabClass = (on: boolean) =>
    `rounded-md px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
      on ? "bg-brand-soft text-brand" : "text-ink-soft hover:text-brand"
    }`;

  return (
    <>
      {tabs.length > 1 && (
        <div role="tablist" aria-label="Filter by category" className="-mx-1 flex gap-1 overflow-x-auto px-1">
          <button type="button" role="tab" aria-selected={!active} onClick={() => setActive(null)} className={tabClass(!active)}>
            All
          </button>
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active === t.id}
              onClick={() => setActive(t.id)}
              className={tabClass(active === t.id)}
            >
              {t.name}
            </button>
          ))}
        </div>
      )}
      {/* A swipeable row on phones, a grid from tablet up */}
      <ul className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-x-6 sm:gap-y-9 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
        {shown.map((course) => (
          <li key={course.id} className="w-[78%] max-w-xs shrink-0 snap-start sm:w-auto sm:max-w-none">
            <CourseCard course={course} />
          </li>
        ))}
      </ul>
    </>
  );
}
