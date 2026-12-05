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
      <ul className="mt-8 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((course) => (
          <li key={course.id}>
            <CourseCard course={course} />
          </li>
        ))}
      </ul>
    </>
  );
}
