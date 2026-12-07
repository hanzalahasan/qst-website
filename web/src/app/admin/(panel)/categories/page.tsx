import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { SimpleList } from "../simple-list";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesAdmin() {
  const { db } = await requireStaff();
  const { data } = await db.from("categories").select("*").order("sort_order");
  return (
    <SimpleList
      table="categories"
      title="Categories"
      intro="Subjects that group your courses. A category can only be deleted once it has no courses. Add a wide landscape photo to use it as the background of the category page header; without one, the header uses the default design."
      singular="category"
      rows={data ?? []}
      summary={(r) => ({ title: String(r.name), detail: `/courses/${r.slug}` })}
      image={{ label: "Header background photo (optional)", column: "hero_image_url" }}
      fields={[
        { name: "name", label: "Name", required: true },
        { name: "slug", label: "Web address (slug)", hint: "Leave blank to create it from the name." },
        { name: "description", label: "Short description", type: "textarea", wide: true },
        { name: "sort_order", label: "Order", type: "number", hint: "Lower numbers appear first." },
      ]}
    />
  );
}
