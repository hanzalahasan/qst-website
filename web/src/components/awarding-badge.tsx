import type { Awarding } from "@/lib/awarding";

/**
 * The awarding body's logo (uploaded under Admin → Accreditations), or its
 * short name as a text badge until a logo is uploaded.
 */
export function AwardingBadge({
  awarding,
  size = "sm",
  className = "",
}: {
  awarding: Awarding;
  size?: "sm" | "md";
  className?: string;
}) {
  const md = size === "md";
  return (
    <span
      title={awarding.name}
      className={`inline-flex items-center rounded-md bg-white ring-1 ring-ink/10 ${
        md ? "h-14 px-3" : "h-8 px-2"
      } ${className}`}
    >
      {awarding.logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin upload of unknown size
        <img
          src={awarding.logo}
          alt={awarding.short}
          loading="lazy"
          className={`w-auto object-contain ${md ? "h-10 max-w-40" : "h-6 max-w-28"}`}
        />
      ) : (
        <span className={`font-bold tracking-wide whitespace-nowrap text-brand ${md ? "text-sm" : "text-[0.7rem]"}`}>
          {awarding.short}
        </span>
      )}
    </span>
  );
}
