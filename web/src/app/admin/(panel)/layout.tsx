import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { requireStaff } from "@/lib/auth";
import { signOut } from "../actions";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | QST Admin" },
  robots: { index: false, follow: false },
};

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/courses", label: "Courses" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/sales-team", label: "Sales team" },
  { href: "/admin/trainers", label: "Trainers" },
  { href: "/admin/testimonials", label: "Testimonials" },
  { href: "/admin/accreditations", label: "Accreditations" },
  { href: "/admin/clients", label: "Clients" },
  { href: "/admin/settings", label: "Site settings" },
];

async function Account() {
  const { staff } = await requireStaff();
  return (
    <div className="text-sm">
      {staff.role === "admin" && (
        <Link href="/admin/users" className="block rounded-lg px-3 py-2 font-medium hover:bg-sky">
          Staff accounts
        </Link>
      )}
      <p className="mt-4 truncate px-3 text-xs text-ink-soft">{staff.fullName || staff.email}</p>
      <form action={signOut}>
        <button type="submit" className="px-3 py-2 text-sm font-medium text-crimson">
          Sign out
        </button>
      </form>
    </div>
  );
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col bg-mist md:flex-row">
      <aside className="border-b border-line bg-white md:w-60 md:shrink-0 md:border-r md:border-b-0">
        <div className="flex items-center justify-between px-5 py-4 md:block">
          <Link href="/admin">
            <Image src="/qst-logo.png" alt="QST admin" width={1100} height={617} className="h-10 w-auto" />
          </Link>
          <Link href="/" className="text-xs font-medium text-ink-soft hover:text-crimson md:mt-3 md:block">
            View website →
          </Link>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 text-sm md:block md:space-y-0.5">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-lg px-3 py-2 font-medium whitespace-nowrap hover:bg-sky"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-line px-3 py-3">
          <Suspense fallback={null}>
            <Account />
          </Suspense>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8">
        <Suspense fallback={<p className="text-sm text-ink-soft">Loading…</p>}>{children}</Suspense>
      </main>
    </div>
  );
}
