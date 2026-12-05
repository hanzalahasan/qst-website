import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { SimpleList } from "../simple-list";

export const metadata: Metadata = { title: "Accreditations" };

export default async function AccreditationsAdmin() {
  const { db } = await requireStaff();
  const { data } = await db.from("accreditations").select("*").order("sort_order");
  return (
    <SimpleList
      table="accreditations"
      title="Accreditations"
      intro="Approvals and awarding bodies shown on the home page. Add only those that the Nepal centre actually holds."
      singular="accreditation"
      rows={data ?? []}
      summary={(r) => ({ title: String(r.name), detail: String(r.verify_url ?? "") })}
      image={{ label: "Logo", column: "logo_url" }}
      fields={[
        { name: "name", label: "Name", required: true },
        {
          name: "verify_url",
          label: "Verification link",
          type: "url",
          hint: "The awarding body's page where your approval can be checked.",
        },
        { name: "sort_order", label: "Order", type: "number" },
      ]}
    />
  );
}
