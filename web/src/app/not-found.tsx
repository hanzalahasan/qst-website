import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-page flex flex-1 flex-col items-start justify-center py-24">
      <p className="eyebrow">Page not found</p>
      <h1 className="h-display mt-3">We couldn&apos;t find that page</h1>
      <div className="rule mt-6" />
      <p className="prose-body mt-6">It may have moved, or the course may no longer be offered.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/courses" className="btn btn-ink">
          Browse courses
        </Link>
        <Link href="/" className="btn btn-outline">
          Home
        </Link>
      </div>
    </main>
  );
}
