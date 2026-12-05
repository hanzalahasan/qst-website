import type { Client } from "@/lib/types";

/** Client logos as a grid of tiles; names stand in for missing logos. */
export function ClientGrid({ clients }: { clients: Client[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {clients.map((c) => {
        const inner = c.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- logos come from admin uploads of any size
          <img
            src={c.logo_url}
            alt={c.name}
            loading="lazy"
            className="max-h-12 w-auto max-w-full object-contain opacity-75 grayscale transition group-hover:opacity-100 group-hover:grayscale-0"
          />
        ) : (
          <span className="text-center text-sm font-semibold text-ink-soft group-hover:text-ink">{c.name}</span>
        );
        const tile = "group flex h-24 items-center justify-center rounded-lg border border-line bg-white px-5";
        return (
          <li key={c.id}>
            {c.website_url ? (
              <a href={c.website_url} target="_blank" rel="noopener" title={c.name} className={`${tile} hover:border-brand/40`}>
                {inner}
              </a>
            ) : (
              <div className={tile} title={c.name}>
                {inner}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
