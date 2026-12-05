import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { formatDate, formatDateRange } from "@/lib/format";

export default async function Dashboard() {
  const { db, staff } = await requireStaff();
  const today = new Date().toISOString().slice(0, 10);
  const [newEnquiries, recent, drafts, published, batches] = await Promise.all([
    db.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    db
      .from("enquiries")
      .select("id, name, course_title, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    db.from("courses").select("id", { count: "exact", head: true }).eq("status", "draft"),
    db.from("courses").select("id", { count: "exact", head: true }).eq("status", "published"),
    db
      .from("batches")
      .select("id, start_date, end_date, course:courses(id, title)")
      .gte("start_date", today)
      .order("start_date")
      .limit(5),
  ]);

  const stats = [
    { label: "New enquiries", value: newEnquiries.count ?? 0, href: "/admin/enquiries?status=new" },
    { label: "Published courses", value: published.count ?? 0, href: "/admin/courses?status=published" },
    { label: "Draft courses", value: drafts.count ?? 0, href: "/admin/courses?status=draft" },
  ];

  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold sm:text-3xl">
        Welcome{staff.fullName ? `, ${staff.fullName.split(" ")[0]}` : ""}
      </h1>

      <ul className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className="card block p-6 hover:border-ink/40">
              <p className="text-2xl font-bold sm:text-3xl">{s.value}</p>
              <p className="mt-1 text-sm text-ink-soft">{s.label}</p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-semibold">Latest enquiries</h2>
            <Link href="/admin/enquiries" className="text-sm font-medium text-crimson">
              All
            </Link>
          </div>
          {recent.data && recent.data.length > 0 ? (
            <ul className="mt-4 divide-y divide-line text-sm">
              {recent.data.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-4 py-3">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{e.name}</span>
                    <span className="block truncate text-xs text-ink-soft">
                      {e.course_title || "General enquiry"} · {formatDate(e.created_at)}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-ink-soft capitalize">{e.status}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink-soft">
              No enquiries yet. They appear here as soon as a visitor sends the form.
            </p>
          )}
        </section>

        <section className="card p-6">
          <h2 className="text-lg font-semibold">Upcoming batches</h2>
          {batches.data && batches.data.length > 0 ? (
            <ul className="mt-4 divide-y divide-line text-sm">
              {batches.data.map((b) => {
                const course = b.course as unknown as { id: string; title: string } | null;
                return (
                  <li key={b.id} className="flex justify-between gap-4 py-3">
                    <Link href={`/admin/courses/${course?.id}#batches`} className="truncate font-medium">
                      {course?.title}
                    </Link>
                    <span className="shrink-0 text-ink-soft">
                      {formatDateRange(b.start_date, b.end_date)}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink-soft">
              No dates scheduled. Add batches from a course&apos;s edit page.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
