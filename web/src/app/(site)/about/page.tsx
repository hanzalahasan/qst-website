import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "About QST Nepal",
  description:
    "QST Training Center in Naxal, Kathmandu is the Nepal centre of QST Training & Consultancy, Qatar, offering professional health, safety and management training.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "About" }]}
        eyebrow="About QST"
        title="Bringing international training excellence to Nepal"
      />
      <section className="container-page grid gap-12 py-14 sm:py-20 lg:grid-cols-[1.5fr_1fr]">
        <div className="prose-body max-w-2xl space-y-5">
          <p>
            QST Training Center opened in Naxal, Kathmandu in November 2026. We are the Nepal
            centre of{" "}
            <a
              href="https://www.qst.qa/"
              target="_blank"
              rel="noopener"
              className="font-medium underline decoration-brand underline-offset-4"
            >
              QST Training &amp; Consultancy
            </a>
            , a professional training provider based in Doha, Qatar.
          </p>
          <p>
            Our purpose is simple: to give people and companies in Nepal access to practical,
            professionally delivered training in health and safety, first aid, food safety and
            management systems, without having to travel abroad for it.
          </p>
          <p>
            Courses run in our classroom in Kathmandu, live online, or at your own workplace for
            groups. Each course page tells you plainly what you will learn, how you will be
            assessed and which certificate you receive.
          </p>
          <p>
            <Link href="/courses" className="btn btn-ink mt-2">
              Browse courses
            </Link>
          </p>
        </div>
        <dl className="card self-start divide-y divide-line p-7 text-sm">
          {[
            ["Centre", "Gahana Pokhari, Naxal, Kathmandu"],
            ["Opened", "November 2026"],
            ["Sister centre", "QST Training & Consultancy, Doha"],
            ["Training", "Classroom · Online · On-site"],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[7rem_1fr] gap-3 py-3">
              <dt className="text-ink-soft">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
