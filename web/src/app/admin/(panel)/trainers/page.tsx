import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { SimpleList } from "../simple-list";

export const metadata: Metadata = { title: "Trainers" };

export default async function TrainersAdmin() {
  const { db } = await requireStaff();
  const { data } = await db.from("trainers").select("*").order("sort_order");
  return (
    <SimpleList
      table="trainers"
      title="Trainers"
      intro="Trainer profiles. Assign trainers to a course from that course's edit page."
      singular="trainer"
      rows={data ?? []}
      summary={(r) => ({ title: String(r.name), detail: String(r.title ?? "") })}
      image={{ label: "Photo (optional)", column: "photo_url" }}
      fields={[
        { name: "name", label: "Name", required: true },
        { name: "title", label: "Title / qualifications", hint: "e.g. Lead HSE Trainer" },
        { name: "bio", label: "Short biography", type: "textarea", wide: true },
        { name: "sort_order", label: "Order", type: "number" },
      ]}
    />
  );
}
