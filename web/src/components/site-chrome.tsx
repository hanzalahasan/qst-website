import Image from "next/image";
import Link from "next/link";
import { getCategories, getSettings } from "@/lib/data";
import { mailLink, SITE_NAME, telLink, whatsappLink } from "@/lib/format";
import { CategoryIcon } from "./category-icon";
import {
  GridIcon,
  MailIcon,
  MenuIcon,
  PhoneIcon,
  PinIcon,
  SearchIcon,
  WhatsAppIcon,
} from "./icons";

const NAV = [
  { href: "/courses", label: "All Courses" },
  { href: "/courses?type=individual", label: "Individuals" },
  { href: "/corporate-training", label: "Corporate" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function Logo({ className = "" }: { className?: string }) {
  return (
    <Image src="/qst-logo.png" alt={SITE_NAME} width={1100} height={617} className={className} priority />
  );
}

/** Course search box. A plain GET form, so it works before any JavaScript loads. */
export function SearchBox({
  placeholder = "Search courses…",
  size = "md",
  className = "",
}: {
  placeholder?: string;
  size?: "md" | "lg";
  className?: string;
}) {
  const big = size === "lg";
  return (
    <form action="/courses" role="search" className={`relative ${className}`}>
      <label htmlFor={`search-${size}`} className="sr-only">
        Search courses
      </label>
      <input
        id={`search-${size}`}
        type="search"
        name="q"
        placeholder={placeholder}
        className={`w-full rounded-md border text-ink placeholder:text-ink-soft/70 focus:border-brand focus:ring-2 focus:ring-brand/15 focus:outline-none ${
          big
            ? "h-14 border-ink/10 bg-white pr-14 pl-5 text-sm shadow-[0_8px_30px_rgba(27,42,82,0.08)]"
            : "h-11 border-transparent bg-tile pr-11 pl-4 text-sm"
        }`}
      />
      <button
        type="submit"
        aria-label="Search"
        className={`absolute top-1/2 -translate-y-1/2 text-brand ${big ? "right-4" : "right-3"}`}
      >
        <SearchIcon width={big ? 20 : 18} height={big ? 20 : 18} />
      </button>
    </form>
  );
}

export async function Header() {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  const tel = telLink(settings);

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-ink text-white">
        <p className="container-page py-2.5 text-center text-xs sm:text-[0.8rem]">
          Now open in Naxal, Kathmandu: health &amp; safety, first aid and ISO training.{" "}
          <Link href="/courses" className="font-semibold text-gold hover:underline">
            Explore courses
          </Link>
        </p>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-white shadow-[0_2px_12px_rgba(27,42,82,0.04)]">
        <div className="container-page flex h-[4.5rem] items-center gap-5 lg:gap-7">
          <Link href="/" aria-label={`${SITE_NAME} home`} className="shrink-0">
            <Logo className="h-11 w-auto" />
          </Link>

          {/* Category menu */}
          <details className="group relative hidden border-l border-line pl-5 lg:block">
            <summary className="flex items-center gap-2 text-sm font-semibold hover:text-brand">
              <GridIcon className="text-brand" />
              Categories
            </summary>
            <div className="absolute top-full left-0 mt-5 w-72 rounded-lg border border-line bg-white p-2 shadow-xl">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/courses/${c.slug}`}
                  className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium hover:bg-brand-soft hover:text-brand"
                >
                  <CategoryIcon slug={c.slug} className="h-5 w-5 text-brand" />
                  {c.name}
                </Link>
              ))}
              <Link
                href="/courses"
                className="mt-1 block border-t border-line px-3 pt-3 pb-2 text-sm font-semibold text-brand"
              >
                View all courses →
              </Link>
            </div>
          </details>

          <SearchBox className="hidden max-w-sm flex-1 md:block" />

          <nav aria-label="Main" className="ml-auto hidden items-center gap-6 xl:flex">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="text-sm font-medium text-ink/80 hover:text-brand">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto hidden items-center gap-4 md:flex xl:ml-0">
            {tel && (
              <a href={tel} className="hidden items-center gap-2 text-sm font-semibold hover:text-brand 2xl:flex">
                <PhoneIcon className="text-brand" />
                {settings.phone}
              </a>
            )}
            <Link href="/contact#enquire" className="btn btn-soft">
              Enquire
            </Link>
          </div>

          {/* Compact menu below xl: a native disclosure, works without JavaScript */}
          <details className="relative ml-auto md:ml-0 xl:hidden">
            <summary
              aria-label="Menu"
              className="flex h-11 w-11 items-center justify-center rounded-md border border-line"
            >
              <MenuIcon />
            </summary>
            <div className="absolute right-0 mt-3 w-72 rounded-lg border border-line bg-white p-3 shadow-xl">
              <SearchBox className="mb-2 md:hidden" />
              <nav aria-label="Mobile">
                {NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block rounded-md px-3 py-2.5 text-sm font-medium hover:bg-mist"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <p className="mt-2 border-t border-line px-3 pt-3 text-xs font-semibold tracking-wide text-ink-soft uppercase">
                Categories
              </p>
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/courses/${c.slug}`}
                  className="block rounded-md px-3 py-2 text-sm hover:bg-mist"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </details>
        </div>
      </header>
    </>
  );
}

export async function Footer() {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  const tel = telLink(settings);
  const mail = mailLink(settings);
  const wa = whatsappLink(settings);
  const socials = [
    { href: settings.facebook_url, label: "Facebook" },
    { href: settings.instagram_url, label: "Instagram" },
    { href: settings.linkedin_url, label: "LinkedIn" },
  ].filter((s) => s.href);

  const linkClass = "text-ink-soft hover:text-brand";

  return (
    <footer className="mt-auto bg-mist pb-24 md:pb-0">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.3fr]">
        <div>
          <h2 className="text-sm font-bold">Courses</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/courses/${c.slug}`} className={linkClass}>
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/courses" className={linkClass}>
                All courses
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold">Centre</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/about" className={linkClass}>
                About QST
              </Link>
            </li>
            <li>
              <Link href="/corporate-training" className={linkClass}>
                Corporate training
              </Link>
            </li>
            {settings.verify_url && (
              <li>
                <a href={settings.verify_url} target="_blank" rel="noopener" className={linkClass}>
                  Verify a certificate
                </a>
              </li>
            )}
            <li>
              <a href="https://www.qst.qa/" target="_blank" rel="noopener" className={linkClass}>
                QST Qatar
              </a>
            </li>
            <li>
              <Link href="/privacy" className={linkClass}>
                Privacy
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {settings.address && (
              <li className="flex gap-2.5">
                <PinIcon className="mt-0.5 shrink-0 text-brand" />
                {settings.map_url ? (
                  <a href={settings.map_url} target="_blank" rel="noopener" className={linkClass}>
                    {settings.address}
                  </a>
                ) : (
                  <span className="text-ink-soft">{settings.address}</span>
                )}
              </li>
            )}
            {tel && (
              <li className="flex gap-2.5">
                <PhoneIcon className="mt-0.5 shrink-0 text-brand" />
                <a href={tel} className={linkClass}>
                  {settings.phone}
                </a>
              </li>
            )}
            {wa && (
              <li className="flex gap-2.5">
                <WhatsAppIcon className="mt-0.5 shrink-0 text-whatsapp" />
                <a href={wa} target="_blank" rel="noopener" className={linkClass}>
                  WhatsApp us
                </a>
              </li>
            )}
            {mail && (
              <li className="flex gap-2.5">
                <MailIcon className="mt-0.5 shrink-0 text-brand" />
                <a href={mail} className={linkClass}>
                  {settings.email}
                </a>
              </li>
            )}
          </ul>
        </div>

        <div className="lg:text-right">
          <Logo className="h-14 w-auto lg:ml-auto" />
          <p className="mt-4 text-sm leading-6 text-ink-soft">
            Bringing international training excellence to Nepal.
          </p>
          {socials.length > 0 && (
            <p className="mt-4 flex gap-4 text-sm font-medium lg:justify-end">
              {socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener" className="hover:text-brand">
                  {s.label}
                </a>
              ))}
            </p>
          )}
          <p className="mt-6 text-xs text-ink-soft">
            © {SITE_NAME}, Kathmandu, Nepal. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Fixed bar on phones: the three ways to reach QST, always one tap away. */
export async function StickyContactBar() {
  const settings = await getSettings();
  const tel = telLink(settings);
  const wa = whatsappLink(settings);

  return (
    <div
      data-sticky-bar
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur md:hidden"
    >
      <div className="flex items-center gap-2.5">
        {tel && (
          <a href={tel} aria-label="Call QST" className="btn btn-outline w-12 shrink-0 px-0">
            <PhoneIcon />
          </a>
        )}
        {wa && (
          <a href={wa} target="_blank" rel="noopener" aria-label="WhatsApp QST" className="btn btn-whatsapp w-12 shrink-0 px-0">
            <WhatsAppIcon />
          </a>
        )}
        <a href="#enquire" className="btn btn-primary flex-1">
          Enquire now
        </a>
      </div>
    </div>
  );
}
