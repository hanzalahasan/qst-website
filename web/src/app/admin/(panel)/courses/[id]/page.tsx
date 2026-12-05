import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { formatDateRange } from "@/lib/format";
import {
  DOCUMENT_LABEL,
  MODE_LABEL,
  type Batch,
  type Category,
  type Course,
  type CourseDocument,
  type SalesRep,
  type Trainer,
} from "@/lib/types";
import {
  addDocument,
  deleteBatch,
  deleteCourse,
  deleteDocument,
  duplicateCourse,
  saveBatch,
} from "../../../actions";
import { ActionForm, ConfirmSubmit, SubmitButton } from "../../../ui";
import { CourseEditor } from "../course-editor";

export const metadata: Metadata = { title: "Edit course" };

const SECTIONS = [
  ["basics", "Basics"],
  ["outline", "Outline"],
  ["pricing", "Modes & price"],
  ["certificate", "Certificate"],
  ["sales", "Sales person"],
  ["faq", "FAQ"],
  ["seo", "SEO"],
  ["batches", "Batches"],
  ["documents", "Downloads"],
];

function BatchFields({ batch }: { batch?: Batch }) {
  return (
    <>
      <label className="block">
        <span className="label">Start date</span>
        <input type="date" name="start_date" required defaultValue={batch?.start_date} className="field" />
      </label>
      <label className="block">
        <span className="label">End date</span>
        <input type="date" name="end_date" defaultValue={batch?.end_date ?? ""} className="field" />
      </label>
      <label className="block">
        <span className="label">Mode</span>
        <select name="mode" defaultValue={batch?.mode ?? "classroom"} className="field">
          {Object.entries(MODE_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label">Time</span>
        <input name="schedule" placeholder="e.g. 9am – 4pm" defaultValue={batch?.schedule} className="field" />
      </label>
      <label className="block">
        <span className="label">Location</span>
        <input name="location" placeholder="e.g. QST centre, Naxal" defaultValue={batch?.location} className="field" />
      </label>
      <label className="block">
        <span className="label">Status</span>
        <select name="status" defaultValue={batch?.status ?? "open"} className="field">
          <option value="open">Open</option>
          <option value="full">Full</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </label>
    </>
  );
}

export default async function EditCourse({ params, searchParams }: PageProps<"/admin/courses/[id]">) {
  const { db } = await requireStaff();
  const { id } = await params;
  const { created } = await searchParams;

  const [course, categories, trainers, assigned, batches, salesReps, documents] = await Promise.all([
    db.from("courses").select("*, category:categories(slug)").eq("id", id).maybeSingle(),
    db.from("categories").select("*").order("sort_order"),
    db.from("trainers").select("*").order("sort_order"),
    db.from("course_trainers").select("trainer_id").eq("course_id", id),
    db.from("batches").select("*").eq("course_id", id).order("start_date"),
    db.from("sales_reps").select("*").order("sort_order"),
    db.from("course_documents").select("*").eq("course_id", id).order("sort_order").order("created_at"),
  ]);
  if (!course.data) notFound();
  const c = course.data as Course & { category: { slug: string } };

  return (
    <div className="max-w-4xl">
      <Link href="/admin/courses" className="text-sm font-medium text-ink-soft hover:text-crimson">
        ← Courses
      </Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-2xl font-bold sm:text-3xl">{c.title}</h1>
        <div className="flex items-center gap-5 pt-2 text-sm">
          {c.status === "published" && (
            <a
              href={`/courses/${c.category.slug}/${c.slug}`}
              target="_blank"
              rel="noopener"
              className="font-medium text-crimson"
            >
              View on website ↗
            </a>
          )}
          <form action={duplicateCourse}>
            <input type="hidden" name="id" value={c.id} />
            <button type="submit" className="font-medium hover:text-crimson">
              Duplicate
            </button>
          </form>
        </div>
      </div>
      {created && (
        <p className="mt-4 rounded-lg bg-sky px-4 py-3 text-sm">
          Course created. Add its outline, price and dates, then set the status to Published.
        </p>
      )}

      <nav aria-label="Sections" className="mt-5 mb-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {SECTIONS.map(([anchor, label]) => (
          <a key={anchor} href={`#${anchor}`} className="text-ink-soft hover:text-crimson">
            {label}
          </a>
        ))}
      </nav>

      <CourseEditor
        course={c}
        categories={(categories.data ?? []) as Category[]}
        trainers={(trainers.data ?? []) as Trainer[]}
        assignedTrainerIds={(assigned.data ?? []).map((r) => r.trainer_id)}
        salesReps={(salesReps.data ?? []) as SalesRep[]}
      />

      <section id="batches" className="card mt-6 scroll-mt-24 p-6">
        <h2 className="text-lg font-semibold">Batches</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Upcoming dates appear on the course page and the home page. Past dates are hidden
          automatically.
        </p>

        <ul className="mt-5 divide-y divide-line">
          {((batches.data ?? []) as Batch[]).map((b) => (
            <li key={b.id} className="py-3">
              <details>
                <summary className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  <span className="font-medium">{formatDateRange(b.start_date, b.end_date)}</span>
                  <span className="text-ink-soft">
                    {[MODE_LABEL[b.mode], b.schedule, b.location].filter(Boolean).join(" · ")}
                  </span>
                  <span className="ml-auto text-xs text-ink-soft capitalize">{b.status}</span>
                  <span className="text-xs font-medium text-crimson">Edit</span>
                </summary>
                <form action={saveBatch} className="mt-4 grid gap-4 sm:grid-cols-3">
                  <input type="hidden" name="id" value={b.id} />
                  <input type="hidden" name="course_id" value={c.id} />
                  <BatchFields batch={b} />
                  <div className="sm:col-span-3">
                    <SubmitButton>Save batch</SubmitButton>
                  </div>
                </form>
                <form action={deleteBatch} className="mt-3">
                  <input type="hidden" name="id" value={b.id} />
                  <ConfirmSubmit label="Delete batch" />
                </form>
              </details>
            </li>
          ))}
        </ul>

        <form action={saveBatch} className="mt-5 grid gap-4 rounded-xl border border-line p-4 sm:grid-cols-3">
          <p className="text-sm font-medium sm:col-span-3">Add a batch</p>
          <input type="hidden" name="course_id" value={c.id} />
          <BatchFields />
          <div className="sm:col-span-3">
            <SubmitButton>Add batch</SubmitButton>
          </div>
        </form>
      </section>

      <section id="documents" className="card mt-6 scroll-mt-24 p-6">
        <h2 className="text-lg font-semibold">Downloads</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Files visitors can download from the course page (PDF or image, up to 10 MB). A course
          outline also appears in the facts card and the Course outline section; a sample
          certificate appears in the Certificate section.
        </p>

        <ul className="mt-5 divide-y divide-line">
          {((documents.data ?? []) as CourseDocument[]).map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 text-sm">
              <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-medium text-brand">
                {DOCUMENT_LABEL[d.kind]}
              </span>
              <a href={d.file_url} target="_blank" rel="noopener" className="font-medium hover:text-brand">
                {d.title || DOCUMENT_LABEL[d.kind]} ↗
              </a>
              <span className="text-xs text-ink-soft uppercase">
                {d.file_url.split(".").pop()}
              </span>
              <form action={deleteDocument} className="ml-auto">
                <input type="hidden" name="id" value={d.id} />
                <ConfirmSubmit label="Delete" />
              </form>
            </li>
          ))}
        </ul>

        <ActionForm
          action={addDocument}
          resetOnSave
          className="mt-5 grid gap-4 rounded-xl border border-line p-4 sm:grid-cols-3"
        >
          <p className="text-sm font-medium sm:col-span-3">Upload a file</p>
          <input type="hidden" name="course_id" value={c.id} />
          <label className="block">
            <span className="label">Type</span>
            <select name="kind" defaultValue="outline" className="field">
              {Object.entries(DOCUMENT_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {value === "other" ? "Other" : label}
                </option>
              ))}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="label">Title shown to visitors (optional)</span>
            <input name="title" placeholder="e.g. Course outline (PDF)" className="field" />
          </label>
          <label className="block sm:col-span-3">
            <span className="label">File</span>
            <input
              type="file"
              name="file"
              required
              accept="application/pdf,image/jpeg,image/png,image/webp"
              className="field py-2"
            />
          </label>
          <div className="sm:col-span-3">
            <SubmitButton>Upload</SubmitButton>
          </div>
        </ActionForm>
      </section>

      <section className="mt-6 rounded-2xl border border-crimson/30 p-6">
        <h2 className="text-sm font-semibold">Delete this course</h2>
        <p className="mt-1 mb-3 text-sm text-ink-soft">
          This removes the course, its batches and its page from the website. It cannot be undone.
          To hide a course instead, set its status to Draft.
        </p>
        <form action={deleteCourse}>
          <input type="hidden" name="id" value={c.id} />
          <ConfirmSubmit label="Delete course" />
        </form>
      </section>
    </div>
  );
}
