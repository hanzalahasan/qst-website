import Image from "next/image";
import Link from "next/link";
import { CategoryIcon } from "@/components/category-icon";
import { ClientGrid } from "@/components/client-grid";
import { CourseTabs } from "@/components/course-tabs";
import {
  ArrowIcon,
  AwardIcon,
  CalendarIcon,
  CheckIcon,
  HandsIcon,
  MonitorIcon,
  UsersIcon,
} from "@/components/icons";
import { LogoMarquee } from "@/components/logo-marquee";
import { SearchBox } from "@/components/site-chrome";
import {
  getAccreditations,
  getCategories,
  getClients,
  getCourses,
  getTestimonials,
  getUpcomingBatches,
} from "@/lib/data";
import { formatDate, formatDateRange } from "@/lib/format";
import { topicImage } from "@/lib/images";
import { MODE_LABEL } from "@/lib/types";

/** Clients shown on the home page; the rest are on /clients. */
const HOME_CLIENTS = 12;

const STRIP = [
  { icon: HandsIcon, title: "Practical, hands-on", sub: "Learn by doing" },
  { icon: AwardIcon, title: "Certificate on", sub: "successful completion" },
  { icon: MonitorIcon, title: "Classroom, online", sub: "or at your workplace" },
  { icon: UsersIcon, title: "Group training", sub: "for companies" },
];

function SectionHeading({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="h-section">{title}</h2>
        <div className="rule mt-3" />
      </div>
      {action}
    </div>
  );
}

export default async function HomePage() {
  const [categories, courses, batches, testimonials, accreditations, clients] = await Promise.all([
    getCategories(),
    getCourses(),
    getUpcomingBatches(),
    getTestimonials(),
    getAccreditations(),
    getClients(),
  ]);
  const countByCategory = new Map<string, number>();
  for (const c of courses) {
    countByCategory.set(c.category_id, (countByCategory.get(c.category_id) ?? 0) + 1);
  }
  // Featured courses first, then the rest of the catalogue
  const ordered = [...courses.filter((c) => c.featured), ...courses.filter((c) => !c.featured)];
  const next = batches[0];

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="overflow-hidden bg-mist">
        <div className="container-page grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-2 lg:gap-10">
          <div>
            <p className="eyebrow">Kathmandu · Nepal</p>
            <h1 className="h-display mt-4 max-w-xl">
              Professional training to <span className="text-brand">international standards</span>, now
              in Nepal
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-ink-soft">
              Health and safety, first aid, food safety and ISO courses for individuals and companies.
              Classroom, online and on-site.
            </p>
            <SearchBox size="lg" placeholder="What do you want to learn?" className="mt-8 max-w-lg" />
            <p className="mt-4 text-xs text-ink-soft">
              Popular:{" "}
              {ordered.slice(0, 3).map((c, i) => (
                <span key={c.id}>
                  {i > 0 && ", "}
                  <Link href={`/courses/${c.category.slug}/${c.slug}`} className="font-medium text-ink hover:text-brand">
                    {c.title}
                  </Link>
                </span>
              ))}
            </p>
          </div>

          {/* Image collage */}
          <div className="relative mx-auto w-full max-w-xl lg:mr-0">
            <div aria-hidden="true" className="dot-grid absolute -top-6 -left-6 h-40 w-40 rounded-lg" />
            <div aria-hidden="true" className="absolute -right-10 -bottom-10 h-56 w-56 rounded-full border border-brand/20" />
            <div className="relative aspect-[5/4] overflow-hidden rounded-xl shadow-[0_20px_50px_rgba(27,42,82,0.18)]">
              <Image
                src={topicImage("training")}
                alt="An instructor teaching a class of adult learners"
                fill
                priority
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover object-center"
              />
            </div>

            <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-xl bg-white p-4 shadow-[0_12px_30px_rgba(27,42,82,0.15)] sm:-left-8">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold text-white">
                <CalendarIcon />
              </span>
              <span className="text-sm">
                {next ? (
                  <>
                    <span className="block text-xs text-ink-soft">Next class · {formatDate(next.start_date)}</span>
                    <span className="block font-semibold">{next.course.title}</span>
                  </>
                ) : (
                  <>
                    <span className="block text-xs text-ink-soft">New batches every month</span>
                    <span className="block font-semibold">Enquire for the next date</span>
                  </>
                )}
              </span>
            </div>

            <div className="absolute top-6 -right-2 hidden items-center gap-3 rounded-xl bg-white p-4 shadow-[0_12px_30px_rgba(27,42,82,0.15)] sm:flex lg:-right-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-brand">
                <AwardIcon />
              </span>
              <span className="text-sm">
                <span className="block font-semibold">Certified training</span>
                <span className="block text-xs text-ink-soft">Sister centre of QST Qatar</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Benefit strip ---------- */}
      <section className="bg-brand text-white">
        <ul className="container-page grid grid-cols-2 gap-6 py-7 lg:grid-cols-4">
          {STRIP.map(({ icon: Icon, title, sub }) => (
            <li key={title} className="flex items-center gap-3.5">
              <Icon width={34} height={34} strokeWidth={1.3} className="shrink-0 text-white/90" />
              <span className="text-sm leading-5 font-semibold">
                {title}
                <br />
                <span className="font-normal text-white/80">{sub}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Categories ---------- */}
      <section className="py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading title="Top Categories" />
          <ul className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {categories.map((cat) => {
              const count = countByCategory.get(cat.id) ?? 0;
              return (
              <li key={cat.id}>
                <Link
                  href={`/courses/${cat.slug}`}
                  className="group flex h-full flex-col gap-2.5 rounded-lg bg-tile px-4 py-4 transition-colors hover:bg-brand hover:text-white sm:flex-row sm:items-center sm:gap-4 sm:px-5 sm:py-5"
                >
                  <CategoryIcon slug={cat.slug} className="shrink-0 text-brand group-hover:text-white" />
                  <span>
                    <span className="block text-[0.8rem] leading-snug font-semibold sm:text-sm">{cat.name}</span>
                    <span className="mt-0.5 block text-xs text-ink-soft group-hover:text-white/80">
                      {count ? `${count} ${count === 1 ? "course" : "courses"}` : "Coming soon"}
                    </span>
                  </span>
                </Link>
              </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ---------- Courses ---------- */}
      {ordered.length > 0 && (
        <section className="pb-16 sm:pb-20">
          <div className="container-page">
            <SectionHeading
              title="Popular Courses"
              action={
                <Link href="/courses" className="flex items-center gap-1.5 text-sm font-semibold text-brand">
                  View all courses <ArrowIcon />
                </Link>
              }
            />
            <div className="mt-7">
              <CourseTabs courses={ordered} categories={categories} />
            </div>
          </div>
        </section>
      )}

      {/* ---------- Help banner ---------- */}
      <section className="pb-16 sm:pb-20">
        <div className="container-page">
          <div className="relative mx-auto flex max-w-3xl flex-col items-start gap-5 rounded-xl bg-brand-soft px-7 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-10">
            <div>
              <p className="text-xs font-semibold text-brand">Let us help</p>
              <p className="mt-1 text-lg font-medium">
                Not sure which course is <strong>right for you</strong>?
              </p>
            </div>
            <a href="#enquire" className="btn bg-gold text-ink hover:bg-[#e6a817]">
              Get free advice
            </a>
          </div>
        </div>
      </section>

      {/* ---------- Upcoming dates ---------- */}
      {batches.length > 0 && (
        <section className="bg-mist py-16 sm:py-20">
          <div className="container-page">
            <SectionHeading eyebrow="Upcoming classes" title="Next Start Dates" />
            <ul className="card mt-9 divide-y divide-line">
              {batches.map((b) => (
                <li key={b.id}>
                  <Link
                    href={`/courses/${b.course.category.slug}/${b.course.slug}`}
                    className="group grid gap-1 px-6 py-4 sm:grid-cols-[12rem_1fr_auto] sm:items-center sm:gap-6"
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold text-brand">
                      <CalendarIcon width={16} height={16} />
                      {formatDateRange(b.start_date, b.end_date)}
                    </span>
                    <span className="font-semibold group-hover:text-brand">{b.course.title}</span>
                    <span className="text-sm text-ink-soft">
                      {MODE_LABEL[b.mode]}
                      {b.status === "full" ? " · Full" : ""}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ---------- Testimonials (once staff add them) ---------- */}
      {testimonials.length > 0 && (
        <section className="py-16 sm:py-20">
          <div className="container-page grid gap-10 lg:grid-cols-[1fr_3fr]">
            <div>
              <h2 className="h-section">What Learners Say</h2>
              <div className="rule mt-3" />
              <p className="mt-5 text-sm leading-6 text-ink-soft">
                Feedback from people who have trained with QST.
              </p>
            </div>
            <ul className="grid gap-5 md:grid-cols-3">
              {testimonials.slice(0, 3).map((t) => (
                <li key={t.id} className="card flex flex-col p-6 shadow-[0_8px_24px_rgba(27,42,82,0.05)]">
                  <span aria-hidden="true" className="text-4xl leading-none font-bold text-brand/20">
                    “
                  </span>
                  <blockquote className="mt-1 text-sm leading-6 text-ink/80">{t.quote}</blockquote>
                  <p className="mt-auto pt-5 text-sm font-semibold">{t.name}</p>
                  {t.role && <p className="text-xs text-ink-soft">{t.role}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ---------- Clients (once staff add them) ---------- */}
      {clients.length > 0 && (
        <section className="pb-16 sm:pb-20">
          <div className="container-page">
            <SectionHeading
              title="Our Clients"
              action={
                <Link href="/clients" className="btn btn-outline">
                  View all clients <ArrowIcon />
                </Link>
              }
            />
            <div className="mt-9">
              <ClientGrid clients={clients.slice(0, HOME_CLIENTS)} />
            </div>
          </div>
        </section>
      )}

      {/* ---------- Promo cards ---------- */}
      <section className="pb-16 sm:pb-20">
        <div className="container-page grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl bg-[#f6f0e8] p-8 sm:p-10">
            <h2 className="text-xl font-bold">Training for Your Team</h2>
            <p className="mt-3 max-w-sm text-sm leading-6 text-ink-soft">
              Any course can run for a private group, at your workplace or ours, on dates that suit you.
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              {["Group rates", "On-site delivery", "Examples from your industry"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <CheckIcon width={15} height={15} className="text-brand" /> {t}
                </li>
              ))}
            </ul>
            <Link href="/corporate-training" className="btn btn-primary mt-7">
              Request a group quote
            </Link>
          </div>
          <div className="rounded-xl bg-brand-soft p-8 sm:p-10">
            <h2 className="text-xl font-bold">Part of QST, Qatar</h2>
            <p className="mt-3 max-w-sm text-sm leading-6 text-ink-soft">
              QST Training Center Nepal is the sister centre of QST Training &amp; Consultancy in Doha,
              bringing the same approach to training to Kathmandu.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/about" className="btn btn-primary">
                About QST Nepal
              </Link>
              <a href="https://www.qst.qa/" target="_blank" rel="noopener" className="btn btn-outline">
                Visit QST Qatar
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Approvals (once staff add them) ---------- */}
      {accreditations.length > 0 && (
        <section className="pb-16 sm:pb-20">
          <div className="container-page">
            <SectionHeading title="Approvals & Awarding Bodies" />
            <div className="mt-9">
              <LogoMarquee items={accreditations} />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
