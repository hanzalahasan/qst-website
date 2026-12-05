"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { SITE_NAME } from "@/lib/format";
import {
  AUDIENCE_LABEL,
  MODE_LABEL,
  RECOGNITION_LABEL,
  type Category,
  type CourseWithCategory,
} from "@/lib/types";
import { CourseCard } from "./course-card";
import { ChevronIcon, SearchIcon } from "./icons";

type Option = { value: string; label: string };
type Group = {
  key: string;
  title: string;
  options: Option[];
  /** The option values a course matches in this group. */
  values: (c: CourseWithCategory) => string[];
};

function durationBucket(days: number | null) {
  if (days == null) return [];
  if (days <= 0.5) return ["half"];
  if (days <= 1) return ["one"];
  if (days <= 5) return ["short"];
  return ["long"];
}

function awardingBody(c: CourseWithCategory) {
  return c.certificate_type === "accredited" && c.awarding_body ? c.awarding_body : SITE_NAME;
}

function languages(c: CourseWithCategory) {
  const text = c.language.toLowerCase();
  return [text.includes("english") && "English", text.includes("nepali") && "Nepali"].filter(
    Boolean,
  ) as string[];
}

/** "Both" courses suit individuals and companies, so they match either option. */
function audiences(c: CourseWithCategory) {
  return c.audience_type === "both" ? ["individual", "corporate"] : [c.audience_type];
}

/** Filters a link can preselect, e.g. the Individuals menu item sends ?type=individual */
function filtersFromParams(
  params: URLSearchParams,
  fallback: Record<string, string[]> = {},
): Record<string, string[]> {
  const type = params.get("type");
  return type === "individual" || type === "corporate" ? { audience: [type] } : fallback;
}

const unique = (values: string[]) => [...new Set(values.filter(Boolean))].sort();

const SORTS = {
  popular: "Most popular",
  title: "Title A–Z",
  "price-asc": "Fee: low to high",
  "price-desc": "Fee: high to low",
} as const;
type Sort = keyof typeof SORTS;

/** Comparable fee, or null when the fee is not published. */
function fee(c: CourseWithCategory) {
  return c.price_display === "on_request" || c.price_npr == null ? null : Number(c.price_npr);
}

/**
 * Catalogue with a filter sidebar. The list is small, so filtering happens in
 * the browser: instant, and no round trip on a slow connection.
 */
export function CourseBrowser({
  courses,
  categories,
  defaultFilters,
}: {
  courses: CourseWithCategory[];
  /** Omit on a category page, where the category is already fixed. */
  categories?: Category[];
  /** Filters switched on when the page opens, e.g. { audience: ["corporate"] }. Visitors can clear them. */
  defaultFilters?: Record<string, string[]>;
}) {
  // The header search box sends visitors here with ?q=, menu links with ?type=
  const params = useSearchParams();
  const paramKey = params.toString();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [selected, setSelected] = useState<Record<string, string[]>>(() =>
    filtersFromParams(params, defaultFilters),
  );
  // A new search or menu link on this same page replaces the current filters
  const [seenParams, setSeenParams] = useState(paramKey);
  if (seenParams !== paramKey) {
    setSeenParams(paramKey);
    setQuery(params.get("q") ?? "");
    setSelected(filtersFromParams(params, defaultFilters));
  }
  const [sort, setSort] = useState<Sort>("popular");
  const [showFilters, setShowFilters] = useState(false);

  const groups = useMemo<Group[]>(() => {
    const all: Group[] = [
      {
        key: "category",
        title: "Category",
        options: (categories ?? []).map((c) => ({ value: c.id, label: c.name })),
        values: (c) => [c.category_id],
      },
      {
        key: "audience",
        title: "Course type",
        options: (["individual", "corporate"] as const).map((v) => ({
          value: v,
          label: AUDIENCE_LABEL[v],
        })),
        values: audiences,
      },
      {
        key: "recognition",
        title: "Certification",
        options: (["international", "local"] as const).map((v) => ({
          value: v,
          label: RECOGNITION_LABEL[v],
        })),
        values: (c) => [c.recognition],
      },
      {
        key: "awarding",
        title: "Awarding body",
        options: unique(courses.map(awardingBody)).map((v) => ({ value: v, label: v })),
        values: (c) => [awardingBody(c)],
      },
      {
        key: "mode",
        title: "Delivery mode",
        options: (["classroom", "online", "blended"] as const).map((v) => ({
          value: v,
          label: MODE_LABEL[v],
        })),
        values: (c) => c.delivery_modes.map((m) => m.mode),
      },
      {
        key: "duration",
        title: "Duration",
        options: [
          { value: "half", label: "Half day" },
          { value: "one", label: "1 day" },
          { value: "short", label: "2–5 days" },
          { value: "long", label: "More than 5 days" },
        ],
        values: (c) => durationBucket(c.duration_days == null ? null : Number(c.duration_days)),
      },
      {
        key: "level",
        title: "Level",
        options: unique(courses.map((c) => c.level)).map((v) => ({ value: v, label: v })),
        values: (c) => [c.level],
      },
      {
        key: "language",
        title: "Language",
        options: unique(courses.flatMap(languages)).map((v) => ({ value: v, label: v })),
        values: languages,
      },
      {
        key: "fee",
        title: "Fee",
        options: [
          { value: "shown", label: "Fee shown" },
          { value: "request", label: "Fee on request" },
        ],
        values: (c) => [fee(c) == null ? "request" : "shown"],
      },
    ];
    // Hide options no course has, and groups left with nothing to choose
    return all
      .map((g) => ({
        ...g,
        options: g.options.filter((o) => courses.some((c) => g.values(c).includes(o.value))),
      }))
      .filter((g) => g.options.length > 0);
  }, [courses, categories]);

  const matchesQuery = (c: CourseWithCategory) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      `${c.title} ${c.summary} ${c.category.name} ${c.awarding_body}`.toLowerCase().includes(q)
    );
  };
  // Options within a group are OR; groups combine with AND
  const matchesGroups = (c: CourseWithCategory, except?: string) =>
    groups.every((g) => {
      const chosen = selected[g.key] ?? [];
      return g.key === except || chosen.length === 0 || g.values(c).some((v) => chosen.includes(v));
    });

  const results = courses
    .filter((c) => matchesQuery(c) && matchesGroups(c))
    .sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "popular") return Number(b.featured) - Number(a.featured);
      // Courses without a published fee go last
      const fa = fee(a);
      const fb = fee(b);
      if (fa == null || fb == null) return fa == null ? (fb == null ? 0 : 1) : -1;
      return sort === "price-asc" ? fa - fb : fb - fa;
    });

  /** How many courses an option would show, given every other active filter. */
  const countFor = (g: Group, value: string) =>
    courses.filter(
      (c) => matchesQuery(c) && matchesGroups(c, g.key) && g.values(c).includes(value),
    ).length;

  const toggle = (key: string, value: string) =>
    setSelected((s) => {
      const current = s[key] ?? [];
      return {
        ...s,
        [key]: current.includes(value) ? current.filter((v) => v !== value) : [...current, value],
      };
    });

  const active = groups.flatMap((g) =>
    (selected[g.key] ?? []).map((value) => ({
      key: g.key,
      value,
      label: g.options.find((o) => o.value === value)?.label ?? value,
    })),
  );
  const clearAll = () => {
    setSelected({});
    setQuery("");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[16.5rem_1fr] lg:gap-10">
      {/* ---------- Sidebar ---------- */}
      <aside aria-label="Filters">
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          aria-expanded={showFilters}
          className="btn btn-outline w-full justify-between lg:hidden"
        >
          Filters{active.length > 0 ? ` (${active.length})` : ""}
          <ChevronIcon className={`transition-transform ${showFilters ? "rotate-180" : ""}`} />
        </button>

        <div className={`${showFilters ? "mt-4 block" : "hidden"} space-y-3 lg:mt-0 lg:block`}>
          <div className="relative">
            <label htmlFor="course-search" className="sr-only">
              Search courses
            </label>
            <input
              id="course-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses"
              className="field pr-10"
            />
            <SearchIcon className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink-soft" />
          </div>

          {groups.map((g) => (
            <details key={g.key} open className="rounded-lg border border-line bg-white">
              <summary className="flex items-center justify-between px-4 py-3 text-sm font-bold">
                {g.title}
                <ChevronIcon
                  className="chevron text-ink-soft transition-transform"
                  width={16}
                  height={16}
                />
              </summary>
              <ul className="space-y-1 px-4 pb-4">
                {g.options.map((o) => {
                  const checked = (selected[g.key] ?? []).includes(o.value);
                  const count = countFor(g, o.value);
                  return (
                    <li key={o.value}>
                      <label
                        className={`flex cursor-pointer items-center gap-2.5 py-1 text-sm ${
                          count === 0 && !checked ? "text-ink-soft/50" : ""
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggle(g.key, o.value)}
                          className="h-4 w-4 accent-brand"
                        />
                        <span className="flex-1">{o.label}</span>
                        <span className="text-xs text-ink-soft">{count}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </details>
          ))}

          {(active.length > 0 || query) && (
            <button
              type="button"
              onClick={clearAll}
              className="text-sm font-semibold text-crimson hover:underline"
            >
              Clear all filters
            </button>
          )}
        </div>
      </aside>

      {/* ---------- Results ---------- */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <p className="text-sm text-ink-soft" role="status">
            Showing <strong className="text-ink">{results.length}</strong> of {courses.length}{" "}
            {courses.length === 1 ? "course" : "courses"}
          </p>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-ink-soft">Sort by</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="field w-auto py-2"
            >
              {Object.entries(SORTS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {active.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {active.map((a) => (
              <li key={`${a.key}-${a.value}`}>
                <button
                  type="button"
                  onClick={() => toggle(a.key, a.value)}
                  aria-label={`Remove filter ${a.label}`}
                  className="flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand hover:bg-[#dbe5f8]"
                >
                  {a.label} <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {results.length > 0 ? (
          <ul className="mt-6 grid gap-x-6 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((course) => (
              <li key={course.id}>
                <CourseCard course={course} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="card mt-6 p-8">
            <p className="text-base font-semibold">No courses match these filters.</p>
            <p className="mt-2 text-sm text-ink-soft">
              Try removing a filter, or{" "}
              <a href="#enquire" className="font-semibold text-brand">
                ask us
              </a>
              : we run many courses on request.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
