import Link from "next/link";
import { SITE_URL } from "@/lib/format";
import { JsonLd } from "./json-ld";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items, className = "text-ink-soft" }: { items: Crumb[]; className?: string }) {
  const all = [{ label: "Home", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs ${className}`}>
          {all.map((c, i) => (
            <li key={c.label} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">/</span>}
              {c.href ? (
                <Link href={c.href} className="hover:text-brand">
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page">{c.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.label,
            ...(c.href ? { item: `${SITE_URL}${c.href}` } : {}),
          })),
        }}
      />
    </>
  );
}

export function PageHeader({
  crumbs,
  eyebrow,
  title,
  intro,
}: {
  crumbs: Crumb[];
  eyebrow?: string;
  title: string;
  intro?: string;
}) {
  return (
    <header className="bg-mist">
      <div className="container-page pt-5 pb-9 sm:pt-6 sm:pb-11">
        <Breadcrumbs items={crumbs} />
        {eyebrow && <p className="eyebrow mt-6">{eyebrow}</p>}
        <h1 className={`h-display max-w-3xl ${eyebrow ? "mt-3" : "mt-5"}`}>{title}</h1>
        <div className="rule mt-5" />
        {intro && <p className="mt-5 max-w-2xl text-[0.95rem] leading-7 text-ink-soft">{intro}</p>}
      </div>
    </header>
  );
}
