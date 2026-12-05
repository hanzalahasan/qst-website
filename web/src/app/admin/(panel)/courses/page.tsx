import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { priceLabel } from "@/lib/format";

export const metadata: Metadata = { title: "Courses" };

export default async function CoursesAdmin({ searchParams }: PageProps<"/admin/courses">) {
  const { db } = await requireStaff();
  const params = await searchParams;
  const status = params.status === "draft" || params.status === "published" ? params.status : null;
  const q = typeof params.q === "string" ? params.q.trim() : "";

  let query = db
    .from("courses")
    .select("id, title, slug, status, featured, price_display, price_npr, category:categories(name, sort_order)")
    .order("title");
  if (status) query = query.eq("status", status);
  if (q) query = query.ilike("title", `%${q.replace(/[%_]/g, "")}%`);
  const { data: courses } = await query;

  const tabs = [
    { label: "All", value: null },
    { label: "Published", value: "published" },
    { label: "Drafts", value: "draft" },
  ];

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold sm:text-3xl">Courses</h1>
        <Link href="/admin/courses/new" className="btn btn-primary">
          Add course
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {tabs.map((t) => (
          <Link
            key={t.label}
            href={t.value ? `/admin/courses?status=${t.value}` : "/admin/courses"}
            className={`rounded-full border px-4 py-1.5 text-sm ${
              status === t.value ? "border-ink bg-ink text-white" : "border-ink/20 bg-white"
            }`}
          >
            {t.label}
          </Link>
        ))}
        <form className="ml-auto flex gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search by title"
            aria-label="Search courses"
            className="field w-56 rounded-full py-1.5"
          />
        </form>
      </div>

      <div className="card mt-5 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs text-ink-soft">
            <tr>
              <th className="px-5 py-3 font-medium">Course</th>
              <th className="px-5 py-3 font-medium">Category</th>
              <th className="px-5 py-3 font-medium">Price shown</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {(courses ?? []).map((c) => (
              <tr key={c.id} className="hover:bg-mist">
                <td className="px-5 py-3">
                  <Link href={`/admin/courses/${c.id}`} className="font-medium hover:text-crimson">
                    {c.title}
                  </Link>
                  {c.featured && <span className="ml-2 text-xs text-crimson">Featured</span>}
                </td>
                <td className="px-5 py-3 text-ink-soft">
                  {(c.category as unknown as { name: string } | null)?.name}
                </td>
                <td className="px-5 py-3 text-ink-soft">{priceLabel(c)}</td>
                <td className="px-5 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      c.status === "published" ? "bg-sky text-ink" : "bg-ink/5 text-ink-soft"
                    }`}
                  >
                    {c.status === "published" ? "Published" : "Draft"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(courses ?? []).length === 0 && (
          <p className="px-5 py-8 text-sm text-ink-soft">No courses match.</p>
        )}
      </div>
    </div>
  );
}
