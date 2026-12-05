import { requireStaff } from "@/lib/auth";

const COLUMNS = [
  "created_at",
  "status",
  "name",
  "phone",
  "email",
  "course_title",
  "kind",
  "participants",
  "message",
  "notes",
  "source_path",
  "sales_person",
] as const;

/** Quote every cell; prefix formula-like values so spreadsheets don't execute them. */
function cell(value: unknown) {
  let text = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET() {
  const { db } = await requireStaff();
  const { data, error } = await db
    .from("enquiries")
    .select(`${COLUMNS.filter((c) => c !== "sales_person").join(",")}, sales_rep:sales_reps(name)`)
    .order("created_at", { ascending: false });
  if (error) return new Response(error.message, { status: 500 });

  const rows: Record<string, unknown>[] = ((data ?? []) as unknown as Record<string, unknown>[]).map((r) => ({
    ...r,
    sales_person: (r.sales_rep as { name?: string } | null)?.name ?? "",
  }));
  const csv = [COLUMNS.join(","), ...rows.map((r) => COLUMNS.map((c) => cell(r[c])).join(","))].join("\r\n");

  return new Response(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="qst-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
