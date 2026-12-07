import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AwardingBadge } from "@/components/awarding-badge";
import { CourseCard } from "@/components/course-card";
import { ChevronIcon, CheckIcon, DownloadIcon, MailIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { DocumentLink, isImage } from "@/components/document-link";
import { JsonLd } from "@/components/json-ld";
import { Breadcrumbs } from "@/components/page-header";
import { ContactCard, type CardContact } from "@/components/contact-card";
import { getCourseDetail, getCourses, getSettings } from "@/lib/data";
import { courseImage } from "@/lib/images";
import {
  formatDateRange,
  formatNpr,
  lines,
  mailLink,
  priceLabel,
  SITE_NAME,
  SITE_URL,
  telLink,
  whatsappLink,
} from "@/lib/format";
import { AUDIENCE_LABEL, DOCUMENT_LABEL, MODE_LABEL, type CourseDocument } from "@/lib/types";

type Props = PageProps<"/courses/[category]/[course]">;

export async function generateStaticParams() {
  const courses = await getCourses();
  return courses.map((c) => ({ category: c.category.slug, course: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, course: slug } = await params;
  const detail = await getCourseDetail(category, slug);
  if (!detail) return {};
  const { course } = detail;
  return {
    title: course.seo_title || `${course.title} Course in Kathmandu`,
    description: course.seo_description || course.summary,
    alternates: { canonical: `/courses/${category}/${slug}` },
    openGraph: { images: [courseImage(course).src] },
  };
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="border-t border-line py-10 first:border-t-0 first:pt-0">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Paragraphs({ text }: { text: string }) {
  return (
    <div className="prose-body space-y-4">
      {lines(text).map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  );
}

function BulletList({ text }: { text: string }) {
  return (
    <ul className="prose-body space-y-2">
      {lines(text).map((item) => (
        <li key={item} className="flex gap-3">
          <CheckIcon className="mt-1.5 shrink-0 text-brand" width={14} height={14} />
          {item}
        </li>
      ))}
    </ul>
  );
}

async function CourseContent({ params }: Pick<Props, "params">) {
  const { category, course: slug } = await params;
  const [detail, settings] = await Promise.all([getCourseDetail(category, slug), getSettings()]);
  if (!detail) notFound();
  const { course, batches, trainers, testimonials, related, salesRep, documents } = detail;
  const outlineDocs = documents.filter((d) => d.kind === "outline");
  const certificateDocs = documents.filter((d) => d.kind === "certificate");

  // Every file for the course, shown under the hero buttons: outline first, then
  // certificate, brochure and the rest. The older single-file fields count too.
  const KIND_ORDER = ["outline", "certificate", "brochure", "other"];
  const legacy = (kind: CourseDocument["kind"], url: string): CourseDocument[] =>
    url && !documents.some((d) => d.kind === kind)
      ? [{ id: `legacy-${kind}`, course_id: course.id, kind, title: "", file_url: url, sort_order: 0 }]
      : [];
  const heroDownloads = [
    ...documents,
    ...legacy("brochure", course.brochure_url),
    ...legacy("certificate", course.certificate_image_url),
  ].sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || a.sort_order - b.sort_order);

  const tel = telLink(settings);

  // The course's sales person if one is assigned, otherwise the centre itself
  const contact: CardContact = salesRep
    ? {
        repId: salesRep.id,
        name: salesRep.name,
        title: salesRep.title,
        location: salesRep.location,
        photoUrl: salesRep.photo_url,
        tel: telLink({ ...settings, phone: salesRep.phone }) ?? telLink(settings),
        whatsapp:
          whatsappLink({ ...settings, whatsapp: salesRep.whatsapp }, course.title) ??
          whatsappLink(settings, course.title),
        mail:
          mailLink({ ...settings, email: salesRep.email }, course.title) ??
          mailLink(settings, course.title),
      }
    : {
        repId: null,
        name: SITE_NAME,
        title: "Course enquiries",
        location: "Naxal, Kathmandu",
        photoUrl: "",
        tel: telLink(settings),
        whatsapp: whatsappLink(settings, course.title),
        mail: mailLink(settings, course.title),
      };
  const wa = whatsappLink(settings, course.title);
  const mail = mailLink(settings, course.title);
  const modes = course.delivery_modes;
  const showPrices = course.price_display !== "on_request";
  const certificate =
    course.certificate_details ||
    (course.certificate_type === "completion"
      ? `${SITE_NAME} certificate of completion`
      : course.awarding_body);

  const facts = [
    { label: "Duration", value: course.duration },
    { label: "Delivery", value: [...new Set(modes.map((m) => MODE_LABEL[m.mode]))].join(" · ") },
    { label: "Level", value: course.level },
    { label: "Suitable for", value: AUDIENCE_LABEL[course.audience_type] },
    { label: "Language", value: course.language },
    { label: "Fee", value: priceLabel(course) },
  ].filter((f) => f.value); // a 3 × 2 grid; the certificate has its own section below

  // Only sections that have content are rendered, and only those get a jump link.
  const sections = [
    { id: "overview", label: "Overview", show: Boolean(course.overview || course.audience) },
    {
      id: "outline",
      label: "Course outline",
      show: course.outline.length > 0 || outlineDocs.length > 0,
    },
    { id: "delivery", label: "Delivery", show: modes.length > 0 },
    { id: "dates", label: "Dates", show: true },
    { id: "fees", label: "Fees", show: true },
    {
      id: "certificate",
      label: "Certificate",
      show: Boolean(certificate || course.assessment || certificateDocs.length > 0),
    },
    { id: "downloads", label: "Downloads", show: documents.length > 0 },
    { id: "trainers", label: "Trainers", show: trainers.length > 0 },
    { id: "faq", label: "FAQ", show: course.faqs.length > 0 },
  ].filter((s) => s.show);
  const has = (id: string) => sections.some((s) => s.id === id);

  const pageUrl = `${SITE_URL}/courses/${category}/${slug}`;
  const image = courseImage(course);

  return (
    <article>
      {/* Hero */}
      <header className="border-b border-line bg-mist">
        <div className="container-page pt-5 sm:pt-6">
          <Breadcrumbs
            items={[
              { label: "Courses", href: "/courses" },
              { label: course.category.name, href: `/courses/${course.category.slug}` },
              { label: course.title },
            ]}
          />
        </div>
        <div className="container-page grid gap-10 pt-5 pb-10 sm:pb-12 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
          <div>
            <p className="eyebrow">{course.category.name}</p>
            <h1 className="h-display mt-3">{course.title}</h1>
            <div className="rule mt-6" />
            {course.summary && (
              <p className="mt-5 max-w-xl text-base leading-7 text-ink-soft">{course.summary}</p>
            )}
            {course.awarding && (
              <div className="mt-6 flex items-center gap-3.5">
                <AwardingBadge awarding={course.awarding} size="md" className="shrink-0" />
                <p className="text-sm leading-snug text-ink-soft">
                  {course.certificate_type === "accredited" ? "Certified by" : "Exam preparation for"}
                  <span className="block font-semibold text-ink">{course.awarding.name}</span>
                </p>
              </div>
            )}
            {/* Phones: Enquire full width, the quick-contact buttons share one row */}
            <div
              className={`mt-8 grid gap-2.5 sm:flex sm:flex-wrap sm:gap-3 ${
                ["grid-cols-1", "grid-cols-1", "grid-cols-2", "grid-cols-3"][[wa, tel, mail].filter(Boolean).length]
              }`}
            >
              <a href="#enquire" className="btn btn-primary col-span-full">
                Enquire about this course
              </a>
              {wa && (
                <a href={wa} target="_blank" rel="noopener" className="btn btn-whatsapp px-2 sm:px-5">
                  <WhatsAppIcon /> WhatsApp
                </a>
              )}
              {tel && (
                <a href={tel} className="btn btn-outline px-2 sm:px-5">
                  <PhoneIcon /> Call
                </a>
              )}
              {mail && (
                <a href={mail} className="btn btn-outline px-2 sm:px-5">
                  <MailIcon /> Email
                </a>
              )}
            </div>
            {heroDownloads.length > 0 && (
              <div className="mt-8 border-t border-line pt-6">
                <h2 className="text-xs font-semibold tracking-wide text-ink-soft uppercase">Downloads</h2>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {heroDownloads.map((d) => (
                    <li key={d.id}>
                      <DocumentLink doc={d} compact />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside aria-label="Key facts" className="card self-start overflow-hidden shadow-[0_12px_30px_rgba(27,42,82,0.08)]">
            <div className="relative aspect-[5/2] bg-mist">
              {image.uploaded ? (
                // eslint-disable-next-line @next/next/no-img-element -- admin upload of unknown size
                <img src={image.src} alt="" className="h-full w-full object-cover" />
              ) : (
                <Image src={image.src} alt="" fill priority sizes="(min-width: 1024px) 440px, 100vw" className="object-cover" />
              )}
            </div>
            <div className="p-5 sm:p-6">
              <h2 className="sr-only">Key facts</h2>
              {/* 3 columns × 2 rows; the 1px gaps over a tinted background draw the grid lines */}
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3">
                {facts.map((f) => (
                  <div key={f.label} className="bg-white px-3.5 py-3">
                    <dt className="text-[0.68rem] font-semibold tracking-wide text-ink-soft uppercase">
                      {f.label}
                    </dt>
                    <dd className="mt-1 text-sm leading-snug font-semibold">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
      </header>

      {/* Jump links */}
      <nav aria-label="On this page" className="border-b border-line bg-white">
        <ul className="container-page flex gap-6 overflow-x-auto py-3 text-sm whitespace-nowrap">
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="text-ink-soft hover:text-brand">
                {s.label}
              </a>
            </li>
          ))}
          <li>
            <a href="#enquire" className="font-semibold text-brand">
              Enquire
            </a>
          </li>
        </ul>
      </nav>

      <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-14">
        <aside aria-label="Contact" className="order-last lg:col-start-2 lg:row-start-1">
          <div className="lg:sticky lg:top-28">
            <ContactCard contact={contact} courseId={course.id} courseTitle={course.title} />
          </div>
        </aside>

        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
        {has("overview") && (
          <Section id="overview" title="About this course">
            {course.overview && <Paragraphs text={course.overview} />}
            {course.audience && (
              <>
                <h3 className="mt-8 mb-3 text-sm font-semibold">Who it&apos;s for</h3>
                <BulletList text={course.audience} />
              </>
            )}
            {course.entry_requirements && (
              <>
                <h3 className="mt-8 mb-3 text-sm font-semibold">Entry requirements</h3>
                <Paragraphs text={course.entry_requirements} />
              </>
            )}
          </Section>
        )}

        {has("outline") && (
          <Section id="outline" title="Course outline">
            {outlineDocs.length > 0 && (
              <div className={`grid gap-3 sm:grid-cols-2 ${course.outline.length > 0 ? "mb-6" : ""}`}>
                {outlineDocs.map((d) => (
                  <DocumentLink key={d.id} doc={d} />
                ))}
              </div>
            )}
            {course.outline.length > 0 && (
            <div className="divide-y divide-line rounded-xl border border-line">
              {course.outline.map((module, i) => (
                <details key={`${i}-${module.title}`} open={i === 0} className="group">
                  <summary className="flex items-center gap-4 px-5 py-4">
                    <span className="w-6 text-xs font-semibold text-brand">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 font-medium">{module.title}</span>
                    <ChevronIcon className="chevron shrink-0 text-ink-soft transition-transform" />
                  </summary>
                  {module.topics.length > 0 && (
                    <ul className="prose-body list-disc space-y-1.5 pr-5 pb-5 pl-[4.25rem] marker:text-ink-soft/50">
                      {module.topics.map((topic) => (
                        <li key={topic}>{topic}</li>
                      ))}
                    </ul>
                  )}
                </details>
              ))}
            </div>
            )}
          </Section>
        )}

        {has("delivery") && (
          <Section id="delivery" title="How you can take it">
            <ul className="grid gap-4 sm:grid-cols-2">
              {modes.map((m) => (
                <li key={m.mode} className="card p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-base font-semibold">{MODE_LABEL[m.mode]}</h3>
                    {showPrices && m.price != null && (
                      <span className="text-sm font-medium">{formatNpr(m.price)}</span>
                    )}
                  </div>
                  {m.note && <p className="mt-2 text-sm leading-6 text-ink-soft">{m.note}</p>}
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section id="dates" title="Upcoming dates">
          {batches.length > 0 ? (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {batches.map((b) => (
                <li
                  key={b.id}
                  className="grid gap-x-6 gap-y-1 px-5 py-4 text-sm sm:grid-cols-[1.2fr_1fr_auto] sm:items-center"
                >
                  <span className="font-medium">{formatDateRange(b.start_date, b.end_date)}</span>
                  <span className="text-ink-soft">
                    {[MODE_LABEL[b.mode], b.schedule, b.location].filter(Boolean).join(" · ")}
                  </span>
                  {b.status === "full" ? (
                    <span className="text-ink-soft">Full</span>
                  ) : (
                    <a href="#enquire" className="font-semibold text-brand">
                      Enquire
                    </a>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="prose-body">
              New dates are arranged regularly, and we can schedule a class for your group.{" "}
              <a href="#enquire" className="font-semibold text-brand">
                Ask for the next available date
              </a>
              .
            </p>
          )}
        </Section>

        <Section id="fees" title="Fees">
          <p className="text-xl font-bold">{priceLabel(course)}</p>
          {course.price_note && <p className="prose-body mt-3">{course.price_note}</p>}
          <p className="prose-body mt-3">
            {showPrices
              ? "Training a team? Ask us for group and corporate rates."
              : "Send an enquiry and we'll reply with the fee for individuals or groups."}
          </p>
        </Section>

        {has("certificate") && (
          <Section id="certificate" title="Certificate and assessment">
            <dl className="prose-body space-y-4">
              {certificate && (
                <div>
                  <dt className="text-sm font-semibold text-ink">Certificate</dt>
                  <dd>
                    {certificate}
                    {course.certificate_type === "accredited" && course.awarding_body && (
                      <> Awarded by {course.awarding_body}.</>
                    )}
                  </dd>
                </div>
              )}
              {course.certificate_validity && (
                <div>
                  <dt className="text-sm font-semibold text-ink">Validity</dt>
                  <dd>{course.certificate_validity}</dd>
                </div>
              )}
              {course.assessment && (
                <div>
                  <dt className="text-sm font-semibold text-ink">Assessment</dt>
                  <dd>{course.assessment}</dd>
                </div>
              )}
            </dl>
            {course.certificate_image_url && (
              // eslint-disable-next-line @next/next/no-img-element -- admin upload of unknown size
              <img
                src={course.certificate_image_url}
                alt={`Sample certificate for ${course.title}`}
                loading="lazy"
                className="mt-6 max-w-sm rounded-xl border border-line"
              />
            )}
            {certificateDocs.length > 0 && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {certificateDocs.map((d) =>
                  isImage(d.file_url) ? (
                    <a key={d.id} href={d.file_url} target="_blank" rel="noopener" className="group block">
                      {/* eslint-disable-next-line @next/next/no-img-element -- admin upload of unknown size */}
                      <img
                        src={d.file_url}
                        alt={d.title || `${DOCUMENT_LABEL.certificate} for ${course.title}`}
                        loading="lazy"
                        className="w-full rounded-xl border border-line transition-shadow group-hover:shadow-lg"
                      />
                      <span className="mt-2 flex items-center gap-1.5 text-sm font-medium text-brand">
                        <DownloadIcon width={16} height={16} /> {d.title || DOCUMENT_LABEL.certificate}
                      </span>
                    </a>
                  ) : (
                    <DocumentLink key={d.id} doc={d} />
                  ),
                )}
              </div>
            )}
            {settings.verify_url && (
              <p className="mt-5 text-sm">
                <a
                  href={settings.verify_url}
                  target="_blank"
                  rel="noopener"
                  className="font-medium underline decoration-brand underline-offset-4"
                >
                  Verify a QST certificate
                </a>
              </p>
            )}
          </Section>
        )}

        {has("downloads") && (
          <Section id="downloads" title="Downloads">
            <ul className="grid gap-3 sm:grid-cols-2">
              {documents.map((d) => (
                <li key={d.id}>
                  <DocumentLink doc={d} />
                </li>
              ))}
            </ul>
          </Section>
        )}

        {has("trainers") && (
          <Section id="trainers" title="Your trainers">
            <ul className="grid gap-5 sm:grid-cols-2">
              {trainers.map((t) => (
                <li key={t.id} className="card flex gap-4 p-5">
                  {t.photo_url && (
                    // eslint-disable-next-line @next/next/no-img-element -- admin upload of unknown size
                    <img
                      src={t.photo_url}
                      alt=""
                      loading="lazy"
                      className="h-16 w-16 shrink-0 rounded-full object-cover"
                    />
                  )}
                  <div>
                    <h3 className="text-base font-semibold">{t.name}</h3>
                    {t.title && <p className="text-xs text-ink-soft">{t.title}</p>}
                    {t.bio && <p className="mt-2 text-sm leading-6 text-ink-soft">{t.bio}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {testimonials.length > 0 && (
          <Section id="reviews" title="What learners say">
            <ul className="grid gap-5 sm:grid-cols-2">
              {testimonials.map((t) => (
                <li key={t.id} className="card p-6">
                  <blockquote className="text-sm leading-6">
                    “{t.quote}”
                  </blockquote>
                  <p className="mt-4 text-sm font-medium">{t.name}</p>
                  {t.role && <p className="text-xs text-ink-soft">{t.role}</p>}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {has("faq") && (
          <Section id="faq" title="Frequently asked questions">
            <div className="divide-y divide-line rounded-xl border border-line">
              {course.faqs.map((faq) => (
                <details key={faq.q}>
                  <summary className="flex items-center gap-4 px-5 py-4">
                    <span className="flex-1 font-medium">{faq.q}</span>
                    <ChevronIcon className="chevron shrink-0 text-ink-soft transition-transform" />
                  </summary>
                  <p className="prose-body px-5 pb-5">{faq.a}</p>
                </details>
              ))}
            </div>
          </Section>
        )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="border-t border-line bg-mist py-14">
          <div className="container-page">
            <h2 className="h-section">Related courses</h2>
            <ul className="mt-8 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((c) => (
                <li key={c.id}>
                  <CourseCard course={c} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Course",
          name: course.title,
          description: course.summary || course.overview,
          url: pageUrl,
          provider: { "@id": `${SITE_URL}/#organization` },
          ...(course.level ? { educationalLevel: course.level } : {}),
          ...(certificate ? { educationalCredentialAwarded: certificate } : {}),
          ...(showPrices && course.price_npr != null
            ? {
                offers: {
                  "@type": "Offer",
                  price: Number(course.price_npr),
                  priceCurrency: "NPR",
                  category: "Paid",
                },
              }
            : {}),
          hasCourseInstance: modes.map((m) => ({
            "@type": "CourseInstance",
            courseMode: m.mode === "classroom" ? "Onsite" : m.mode === "online" ? "Online" : "Blended",
          })),
        }}
      />
      {course.faqs.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: course.faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }}
        />
      )}
    </article>
  );
}

export default function CoursePage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-[70vh] bg-mist" />}>
      <CourseContent params={params} />
    </Suspense>
  );
}
