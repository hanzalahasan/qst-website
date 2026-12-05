import { Suspense } from "react";
import { getCourses, getSettings } from "@/lib/data";
import { mailLink, telLink, whatsappLink } from "@/lib/format";
import { EnquiryForm } from "./enquiry-form";
import { ClockIcon, MailIcon, PhoneIcon, WhatsAppIcon } from "./icons";

async function courseOptions() {
  const courses = await getCourses();
  return courses.map((c) => ({
    id: c.id,
    title: c.title,
    path: `/courses/${c.category.slug}/${c.slug}`,
  }));
}

/** The enquiry form on its own, for pages that place it themselves (e.g. a hero). */
export async function EnquiryFormCard(props: Omit<React.ComponentProps<typeof EnquiryForm>, "courses">) {
  const options = await courseOptions();
  return (
    <Suspense fallback={<div className="card min-h-96 p-8" />}>
      <EnquiryForm courses={options} {...props} />
    </Suspense>
  );
}

/** The enquiry block at the foot of every public page (target of "#enquire"). */
export async function EnquirySection() {
  const [settings, options] = await Promise.all([getSettings(), courseOptions()]);
  const tel = telLink(settings);
  const wa = whatsappLink(settings);
  const mail = mailLink(settings);

  return (
    <section id="enquire" className="bg-brand-soft/70 py-16 sm:py-20">
      <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <p className="eyebrow">Enquire</p>
          <h2 className="h-section mt-3">Talk to us about your training</h2>
          <div className="rule mt-5" />
          <p className="prose-body mt-5 max-w-md">
            Tell us which course you&apos;re interested in and we&apos;ll reply with dates, fees and
            how to enrol. No obligation.
          </p>

          <ul className="mt-8 space-y-4 text-sm">
            {tel && (
              <li>
                <a href={tel} className="flex items-center gap-3 font-medium hover:text-brand">
                  <PhoneIcon className="text-brand" />
                  {settings.phone}
                </a>
              </li>
            )}
            {wa && (
              <li>
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener"
                  className="flex items-center gap-3 font-medium hover:text-brand"
                >
                  <WhatsAppIcon className="text-whatsapp" />
                  Chat on WhatsApp
                </a>
              </li>
            )}
            {mail && (
              <li>
                <a href={mail} className="flex items-center gap-3 font-medium hover:text-brand">
                  <MailIcon className="text-brand" />
                  {settings.email}
                </a>
              </li>
            )}
            {settings.hours && (
              <li className="flex items-center gap-3 text-ink-soft">
                <ClockIcon />
                {settings.hours}
              </li>
            )}
          </ul>
        </div>

        <Suspense fallback={<div className="card min-h-96 p-8" />}>
          <EnquiryForm courses={options} />
        </Suspense>
      </div>
    </section>
  );
}
