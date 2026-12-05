import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { SimpleList } from "../simple-list";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsAdmin() {
  const { db } = await requireStaff();
  const { data } = await db.from("clients").select("*").order("sort_order").order("name");
  return (
    <SimpleList
      table="clients"
      title="Clients"
      intro="Companies you have trained, shown as a logo strip on the home page. Only list clients who are happy to be named."
      singular="client"
      rows={data ?? []}
      summary={(r) => ({ title: String(r.name), detail: String(r.website_url ?? "") })}
      image={{ label: "Logo", column: "logo_url" }}
      fields={[
        { name: "name", label: "Company name", required: true },
        { name: "website_url", label: "Website (optional)", type: "url" },
        { name: "sort_order", label: "Order", type: "number" },
      ]}
    />
  );
}
