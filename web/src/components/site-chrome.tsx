import Image from "next/image";
import Link from "next/link";
import { getCategories, getSettings } from "@/lib/data";
import { mailLink, SITE_NAME, telLink, whatsappLink } from "@/lib/format";
import { CategoryIcon } from "./category-icon";
import { DropdownCloser } from "./dropdown-closer";
import {
  CloseIcon,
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

      <DropdownCloser />
      <header className="sticky top-0 z-50 border-b border-line bg-white shadow-[0_2px_12px_rgba(27,42,82,0.04)]">
        <div className="container-page flex h-[4.5rem] items-center gap-5 lg:gap-7">
          <Link href="/" aria-label={`${SITE_NAME} home`} className="shrink-0">
            <Logo className="h-11 w-auto" />
          </Link>

          {/* Category menu */}
          <details data-dropdown className="group relative hidden border-l border-line pl-5 lg:block">
            <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold hover:text-brand group-open:text-brand">
              <GridIcon className="text-brand" />
              Categories
            </summary>
            <div className="absolute top-full left-0 mt-5 w-[36rem] max-w-[calc(100vw-2.5rem)] rounded-lg border border-line bg-white p-2 shadow-xl">
              <div className="grid grid-cols-2 gap-x-1">
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/courses/${c.slug}`}
                    className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium hover:bg-brand-soft hover:text-brand"
                  >
                    <CategoryIcon slug={c.slug} className="h-5 w-5 shrink-0 text-brand" />
                    {c.name}
                  </Link>
                ))}
              </div>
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
          {/* Below md the panel spans the screen and scrolls; from md it is a dropdown */}
          <details data-dropdown className="group ml-auto md:relative md:ml-0 xl:hidden">
            <summary
              aria-label="Menu"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-line group-open:border-brand group-open:text-brand"
            >
              <MenuIcon className="group-open:hidden" />
              <CloseIcon className="hidden group-open:block" />
            </summary>
            <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain border-t border-line bg-white px-5 pt-4 pb-28 shadow-xl md:inset-x-auto md:right-0 md:mt-3 md:max-h-[calc(100dvh-7rem)] md:w-96 md:rounded-lg md:border md:p-3">
              <SearchBox className="mb-3 md:hidden" />
              <nav aria-label="Mobile" className="grid grid-cols-2 gap-1 sm:grid-cols-3 md:grid-cols-1">
                {NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-md px-3 py-3 text-sm font-semibold hover:bg-mist md:py-2.5 md:font-medium"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/contact#enquire"
                  className="rounded-md px-3 py-3 text-sm font-semibold text-brand hover:bg-mist md:hidden"
                >
                  Enquire
                </Link>
              </nav>
              <p className="mt-3 border-t border-line px-3 pt-4 pb-1 text-xs font-semibold tracking-wide text-ink-soft uppercase">
                Categories
              </p>
              <div className="grid gap-x-2 sm:grid-cols-2 md:grid-cols-1">
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/courses/${c.slug}`}
                    className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm hover:bg-mist"
                  >
                    <CategoryIcon slug={c.slug} className="h-5 w-5 shrink-0 text-brand" />
                    {c.name}
                  </Link>
                ))}
              </div>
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

  const linkClass = "text-white/70 hover:text-white";

  return (
    <footer className="mt-auto bg-[#0f1b36] pb-24 text-white md:pb-0">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-block rounded-xl bg-white px-4 py-3" aria-label={`${SITE_NAME} home`}>
            <Logo className="h-12 w-auto" />
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-6 text-white/70">
            Bringing international training excellence to Nepal.
          </p>
          {socials.length > 0 && (
            <p className="mt-4 flex gap-4 text-sm font-medium text-white">
              {socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener" className="hover:text-gold">
                  {s.label}
                </a>
              ))}
            </p>
          )}
          <p className="mt-6 text-xs text-white/50">
            © {SITE_NAME}, Kathmandu, Nepal. All rights reserved.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-white">Courses</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm sm:block sm:space-y-2.5">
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
          <h2 className="text-sm font-bold text-white">Centre</h2>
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
          <h2 className="text-sm font-bold text-white">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {settings.address && (
              <li className="flex gap-2.5">
                <PinIcon className="mt-0.5 shrink-0 text-[#7fa6ec]" />
                {settings.map_url ? (
                  <a href={settings.map_url} target="_blank" rel="noopener" className={linkClass}>
                    {settings.address}
                  </a>
                ) : (
                  <span className="text-white/70">{settings.address}</span>
                )}
              </li>
            )}
            {tel && (
              <li className="flex gap-2.5">
                <PhoneIcon className="mt-0.5 shrink-0 text-[#7fa6ec]" />
                <a href={tel} className={linkClass}>
                  {settings.phone}
                </a>
              </li>
            )}
            {wa && (
              <li className="flex gap-2.5">
                <WhatsAppIcon className="mt-0.5 shrink-0 text-[#25d366]" />
                <a href={wa} target="_blank" rel="noopener" className={linkClass}>
                  WhatsApp us
                </a>
              </li>
            )}
            {mail && (
              <li className="flex gap-2.5">
                <MailIcon className="mt-0.5 shrink-0 text-[#7fa6ec]" />
                <a href={mail} className={linkClass}>
                  {settings.email}
                </a>
              </li>
            )}
          </ul>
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
