import type { Metadata } from "next";
import Link from "next/link";
import { ClientGrid } from "@/components/client-grid";
import { PageHeader } from "@/components/page-header";
import { getClients } from "@/lib/data";

export const metadata: Metadata = {
  title: "Our Clients",
  description: "Organisations in Nepal that have trained their teams with QST Training Center.",
  alternates: { canonical: "/clients" },
};

export default async function ClientsPage() {
  const clients = await getClients();

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Our Clients" }]}
        eyebrow="Trusted by"
        title="Our Clients"
        intro="Organisations that have trained their teams with QST."
      />
      <section className="container-page py-12 sm:py-16">
        {clients.length > 0 ? (
          <ClientGrid clients={clients} />
        ) : (
          <p className="text-sm text-ink-soft">Our client list is coming soon.</p>
        )}
        <div className="mt-12 flex flex-wrap items-center gap-4 rounded-xl bg-brand-soft px-7 py-6">
          <p className="flex-1 font-medium">Want training for your own team?</p>
          <Link href="/corporate-training" className="btn btn-primary">
            Corporate training
          </Link>
        </div>
      </section>
    </>
  );
}
