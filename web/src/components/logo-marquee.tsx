import type { Accreditation } from "@/lib/types";

/** Short lists are repeated so one copy is always wider than the screen. */
const MIN_ITEMS = 10;

function Logo({ item, hidden }: { item: Accreditation; hidden?: boolean }) {
  const inner = item.logo_url ? (
    // eslint-disable-next-line @next/next/no-img-element -- logos come from admin uploads of any size
    <img src={item.logo_url} alt={hidden ? "" : item.name} loading="lazy" className="h-14 w-auto max-w-40 object-contain" />
  ) : (
    <span className="text-sm font-semibold whitespace-nowrap">{item.name}</span>
  );
  return item.verify_url ? (
    <a href={item.verify_url} target="_blank" rel="noopener" tabIndex={hidden ? -1 : undefined} title={item.name}>
      {inner}
    </a>
  ) : (
    inner
  );
}

/**
 * Logos scrolling left in an endless loop: two identical copies of the list
 * slide by exactly one copy's width, then restart. Pauses on hover; stands
 * still for visitors who ask for reduced motion.
 */
export function LogoMarquee({ items }: { items: Accreditation[] }) {
  const repeat = Math.max(1, Math.ceil(MIN_ITEMS / items.length));
  const row = Array.from({ length: repeat }, () => items).flat();
  // About 3 seconds per logo keeps the pace steady whatever the count
  const style = { "--marquee-duration": `${row.length * 3}s` } as React.CSSProperties;

  return (
    <div className="marquee overflow-hidden" style={style}>
      <div className="marquee-track flex w-max">
        {[false, true].map((hidden) => (
          <ul
            key={String(hidden)}
            aria-hidden={hidden || undefined}
            className="flex shrink-0 items-center gap-16 pr-16"
          >
            {row.map((item, i) => (
              <li key={`${item.id}-${i}`} className="shrink-0">
                {/* Only the first copy of each logo is announced to screen readers */}
                <Logo item={item} hidden={hidden || i >= items.length} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
