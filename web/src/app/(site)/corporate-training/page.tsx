import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { CourseBrowser } from "@/components/course-browser";
import { EnquiryFormCard } from "@/components/enquiry-section";
import { PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { Breadcrumbs } from "@/components/page-header";
import { getCategories, getCourses, getSettings } from "@/lib/data";
import { telLink, whatsappLink } from "@/lib/format";
import { topicImage } from "@/lib/images";

export const metadata: Metadata = {
  title: "Corporate Training",
  description:
    "On-site and group training for companies in Nepal. QST delivers health and safety, first aid and fire safety courses at your workplace, scheduled around your team.",
  alternates: { canonical: "/corporate-training" },
};

const HIGHLIGHTS = [
  { title: "Any course", sub: "run privately for your team" },
  { title: "Your site or ours", sub: "or live online" },
  { title: "Certified", sub: "every participant assessed" },
];

export default async function CorporateTrainingPage() {
  const [courses, categories, settings] = await Promise.all([
    getCourses(),
    getCategories(),
    getSettings(),
  ]);
  const tel = telLink(settings);
  const wa = whatsappLink(settings);
  const used = categories.filter((cat) => courses.some((c) => c.category_id === cat.id));

  return (
    <>
      {/* ---------- Hero with quote form ---------- */}
      <header className="relative isolate overflow-hidden bg-ink text-white">
        <Image
          src={topicImage("team")}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover object-center"
        />
        {/* Darker on the text side, lighter behind the form */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-ink/90 via-ink/75 to-ink/45" />
        <div className="container-page grid items-center gap-10 pt-5 pb-14 sm:pt-6 sm:pb-20 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div className="lg:pb-6">
            <Breadcrumbs items={[{ label: "Corporate Training" }]} className="text-white/70 [&_a:hover]:text-white" />
            <p className="eyebrow mt-8 text-sky!">For companies</p>
            <h1 className="h-display mt-3 max-w-md text-white!">Training for your whole team</h1>
            <div className="rule mt-5" />
            <p className="mt-5 max-w-md text-[0.95rem] leading-7 text-white/80">
              Private courses on your dates, with examples from your own workplace.
            </p>

            <dl className="mt-9 grid max-w-lg grid-cols-3 divide-x divide-white/20 border-y border-white/20 py-5">
              {HIGHLIGHTS.map((h) => (
                <div key={h.title} className="px-4 first:pl-0">
                  <dt className="text-sm font-bold">{h.title}</dt>
                  <dd className="mt-1 text-xs leading-5 text-white/70">{h.sub}</dd>
                </div>
              ))}
            </dl>

            {(tel || wa) && (
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <span className="text-sm text-white/70">Prefer to talk?</span>
                {tel && (
                  <a href={tel} className="btn border border-white/40 py-2.5 text-white hover:bg-white/10">
                    <PhoneIcon width={17} height={17} /> Call
                  </a>
                )}
                {wa && (
                  <a href={wa} target="_blank" rel="noopener" className="btn btn-whatsapp py-2.5">
                    <WhatsAppIcon width={17} height={17} /> WhatsApp
                  </a>
                )}
              </div>
            )}
          </div>

          {/* The site-wide enquiry block is hidden on this page, so this form takes its anchor */}
          <div id="enquire" className="scroll-mt-24">
            <EnquiryFormCard variant="quote" />
          </div>
        </div>
      </header>

      {/* ---------- Courses, corporate filter on ---------- */}
      <section className="container-page pt-12 pb-12 sm:pt-16 sm:pb-16">
        <h2 className="h-section">Courses for companies</h2>
        <div className="rule mt-3" />
        <p className="mt-4 max-w-2xl text-sm leading-6 text-ink-soft">
          Every course below can run for your team. Clear the filter to see the full catalogue.
        </p>
        <div className="mt-8">
          <Suspense fallback={<div className="min-h-96" />}>
            <CourseBrowser
              courses={courses}
              categories={used}
              defaultFilters={{ audience: ["corporate"] }}
            />
          </Suspense>
        </div>
      </section>
    </>
  );
}
