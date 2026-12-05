import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { SimpleList } from "../simple-list";

export const metadata: Metadata = { title: "Sales team" };

export default async function SalesTeamAdmin() {
  const { db } = await requireStaff();
  const [reps, courses] = await Promise.all([
    db.from("sales_reps").select("*").order("sort_order"),
    db.from("courses").select("sales_rep_id"),
  ]);
  const courseCount = new Map<string, number>();
  for (const c of courses.data ?? []) {
    if (c.sales_rep_id) courseCount.set(c.sales_rep_id, (courseCount.get(c.sales_rep_id) ?? 0) + 1);
  }

  return (
    <SimpleList
      table="sales_reps"
      title="Sales team"
      intro="The people visitors can contact about a course. Assign a sales person on each course's edit page: their photo and contact buttons appear on that course, and its enquiries are assigned to them."
      singular="sales person"
      rows={reps.data ?? []}
      summary={(r) => ({
        title: `${r.name}${r.active ? "" : " (inactive)"}`,
        detail: [r.title, `${courseCount.get(String(r.id)) ?? 0} courses`].filter(Boolean).join(" · "),
      })}
      image={{ label: "Photo", column: "photo_url" }}
      fields={[
        { name: "name", label: "Name", required: true },
        { name: "title", label: "Job title", hint: "e.g. Course Advisor" },
        { name: "phone", label: "Phone", hint: "With country code, e.g. +977 98XXXXXXXX" },
        { name: "whatsapp", label: "WhatsApp number", hint: "With country code" },
        { name: "email", label: "Email", hint: "Enquiry emails for their courses go here too." },
        { name: "location", label: "Location", hint: "e.g. Naxal, Kathmandu" },
        { name: "sort_order", label: "Order", type: "number" },
        { name: "active", label: "Active (shown on the website)", type: "checkbox" },
      ]}
    />
  );
}
