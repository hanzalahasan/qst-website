import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Back soon",
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-mist px-6 py-20">
      <div className="w-full max-w-lg rounded-2xl border border-line bg-white p-10 text-center shadow-sm">
        <Image
          src="/qst-logo.png"
          alt="QST Training Center"
          width={120}
          height={60}
          className="mx-auto h-auto w-28"
          priority
        />
        <h1 className="mt-8 text-2xl font-bold text-ink">We&rsquo;ll be back soon</h1>
        <p className="mt-3 text-ink-soft">
          Our website is being updated. In the meantime, you can reach us directly for course
          information and bookings.
        </p>
        <div className="mt-8 space-y-2 text-sm text-ink">
          <p>
            <a href="tel:+9779740740309" className="font-semibold text-brand hover:underline">
              +977 9740740309
            </a>
          </p>
          <p>
            <a href="mailto:info@qst.com.np" className="font-semibold text-brand hover:underline">
              info@qst.com.np
            </a>
          </p>
          <p className="text-ink-soft">Gahana Pokhari, Naxal, Kathmandu</p>
        </div>
      </div>
    </main>
  );
}
