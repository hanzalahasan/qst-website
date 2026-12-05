import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { SimpleList } from "../simple-list";

export const metadata: Metadata = { title: "Testimonials" };

export default async function TestimonialsAdmin() {
  const { db } = await requireStaff();
  const [testimonials, courses] = await Promise.all([
    db.from("testimonials").select("*").order("sort_order"),
    db.from("courses").select("id, title").order("title"),
  ]);
  return (
    <SimpleList
      table="testimonials"
      title="Testimonials"
      intro="Quotes from real learners. Link a quote to a course to show it on that course's page; the first three appear on the home page."
      singular="testimonial"
      rows={testimonials.data ?? []}
      summary={(r) => ({ title: String(r.name), detail: String(r.quote) })}
      fields={[
        { name: "name", label: "Name", required: true },
        { name: "role", label: "Role / company" },
        { name: "quote", label: "Quote", type: "textarea", required: true, wide: true },
        {
          name: "course_id",
          label: "Course",
          type: "select",
          options: [
            { value: "", label: "Not linked to a course" },
            ...(courses.data ?? []).map((c) => ({ value: c.id, label: c.title })),
          ],
        },
        { name: "sort_order", label: "Order", type: "number" },
        { name: "published", label: "Show on website", type: "checkbox" },
      ]}
    />
  );
}
