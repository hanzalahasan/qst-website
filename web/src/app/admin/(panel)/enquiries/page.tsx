import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import type { Enquiry } from "@/lib/types";
import { deleteEnquiry, updateEnquiry } from "../../actions";
import { ActionForm, ConfirmSubmit, SubmitButton } from "../../ui";

export const metadata: Metadata = { title: "Enquiries" };

const STATUSES = ["new", "contacted", "enrolled", "closed"] as const;
const STATUS_STYLE: Record<string, string> = {
  new: "bg-crimson text-white",
  contacted: "bg-sky text-ink",
  enrolled: "bg-whatsapp text-white",
  closed: "bg-ink/5 text-ink-soft",
};

const when = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Kathmandu",
});

export default async function EnquiriesAdmin({ searchParams }: PageProps<"/admin/enquiries">) {
  const { db, staff } = await requireStaff();
  const params = await searchParams;
  const status = STATUSES.find((s) => s === params.status) ?? null;
  const rep = typeof params.rep === "string" ? params.rep : "";

  const { data: repRows } = await db.from("sales_reps").select("id, name").order("sort_order");
  const reps = repRows ?? [];
  const repName = new Map(reps.map((r) => [r.id, r.name]));

  let query = db.from("enquiries").select("*").order("created_at", { ascending: false }).limit(200);
  if (status) query = query.eq("status", status);
  if (rep === "none") query = query.is("sales_rep_id", null);
  else if (repName.has(rep)) query = query.eq("sales_rep_id", rep);
  const { data } = await query;
  const enquiries = (data ?? []) as Enquiry[];

  const href = (next: { status?: string | null; rep?: string }) => {
    const p = new URLSearchParams();
    const s = next.status === undefined ? status : next.status;
    const r = next.rep === undefined ? rep : next.rep;
    if (s) p.set("status", s);
    if (r) p.set("rep", r);
    const q = p.toString();
    return q ? `/admin/enquiries?${q}` : "/admin/enquiries";
  };

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold sm:text-3xl">Enquiries</h1>
        <a href="/admin/enquiries/export" className="btn btn-outline">
          Download CSV
        </a>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {[null, ...STATUSES].map((s) => (
          <Link
            key={s ?? "all"}
            href={href({ status: s })}
            className={`rounded-full border px-4 py-1.5 text-sm capitalize ${
              status === s ? "border-ink bg-ink text-white" : "border-ink/20 bg-white"
            }`}
          >
            {s ?? "All"}
          </Link>
        ))}
        {reps.length > 0 && (
          <form className="ml-auto flex items-center gap-2 text-sm">
            {status && <input type="hidden" name="status" value={status} />}
            <label htmlFor="rep" className="text-ink-soft">
              Sales person
            </label>
            <select id="rep" name="rep" defaultValue={rep} className="field w-auto py-1.5">
              <option value="">Everyone</option>
              <option value="none">Unassigned</option>
              {reps.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <button type="submit" className="btn btn-outline min-h-9 py-1.5">
              Show
            </button>
          </form>
        )}
      </div>

      <ul className="card mt-5 divide-y divide-line">
        {enquiries.length === 0 && (
          <li className="px-5 py-8 text-sm text-ink-soft">
            {status || rep ? "No enquiries match." : "No enquiries yet."}
          </li>
        )}
        {enquiries.map((e) => {
          const digits = e.phone.replace(/\D/g, "");
          return (
            <li key={e.id} className="px-5 py-4">
              <details>
                <summary className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${STATUS_STYLE[e.status]}`}>
                    {e.status}
                  </span>
                  <span className="font-medium">{e.name}</span>
                  <span className="text-ink-soft">{e.course_title || "General enquiry"}</span>
                  {e.sales_rep_id && repName.has(e.sales_rep_id) && (
                    <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-medium text-brand">
                      {repName.get(e.sales_rep_id)}
                    </span>
                  )}
                  <span className="ml-auto text-xs text-ink-soft">{when.format(new Date(e.created_at))}</span>
                </summary>

                <div className="mt-4 grid gap-6 sm:grid-cols-2">
                  <dl className="space-y-2 text-sm">
                    <div className="flex gap-3">
                      <dt className="w-24 shrink-0 text-ink-soft">Phone</dt>
                      <dd className="flex flex-wrap gap-x-4">
                        <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className="font-medium text-crimson">
                          {e.phone}
                        </a>
                        <a
                          href={`https://wa.me/${digits}`}
                          target="_blank"
                          rel="noopener"
                          className="font-medium text-whatsapp"
                        >
                          WhatsApp
                        </a>
                      </dd>
                    </div>
                    {e.email && (
                      <div className="flex gap-3">
                        <dt className="w-24 shrink-0 text-ink-soft">Email</dt>
                        <dd>
                          <a href={`mailto:${e.email}`} className="font-medium text-crimson">
                            {e.email}
                          </a>
                        </dd>
                      </div>
                    )}
                    <div className="flex gap-3">
                      <dt className="w-24 shrink-0 text-ink-soft">For</dt>
                      <dd>
                        {e.kind === "corporate" ? "Company / group" : "Individual"}
                        {e.participants ? ` · ${e.participants} participants` : ""}
                      </dd>
                    </div>
                    {e.message && (
                      <div className="flex gap-3">
                        <dt className="w-24 shrink-0 text-ink-soft">Message</dt>
                        <dd className="whitespace-pre-wrap">{e.message}</dd>
                      </div>
                    )}
                    {e.source_path && (
                      <div className="flex gap-3">
                        <dt className="w-24 shrink-0 text-ink-soft">Sent from</dt>
                        <dd className="truncate text-ink-soft">{e.source_path}</dd>
                      </div>
                    )}
                  </dl>

                  <div>
                    <ActionForm action={updateEnquiry} className="grid gap-3">
                      <input type="hidden" name="id" value={e.id} />
                      <label className="block">
                        <span className="label">Status</span>
                        <select name="status" defaultValue={e.status} className="field capitalize">
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block">
                        <span className="label">Staff notes</span>
                        <textarea name="notes" rows={3} defaultValue={e.notes} className="field" />
                      </label>
                      <div>
                        <SubmitButton>Save</SubmitButton>
                      </div>
                    </ActionForm>
                    {staff.role === "admin" && (
                      <ActionForm action={deleteEnquiry}>
                        <input type="hidden" name="id" value={e.id} />
                        <ConfirmSubmit label="Delete enquiry" />
                      </ActionForm>
                    )}
                  </div>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
