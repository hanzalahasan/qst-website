import type { Course, SiteSettings } from "./types";

export const SITE_NAME = "QST Training Center";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://qst.com.np";

const npr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function formatNpr(amount: number) {
  return `NPR ${npr.format(amount)}`;
}

/** The price exactly as the admin chose to show it for this course. */
export function priceLabel(course: Pick<Course, "price_display" | "price_npr">) {
  if (course.price_display === "on_request" || course.price_npr == null) {
    return "On request";
  }
  const amount = formatNpr(Number(course.price_npr));
  return course.price_display === "from" ? `From ${amount}` : amount;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(isoDate: string) {
  return dateFormat.format(new Date(`${isoDate.slice(0, 10)}T00:00:00Z`));
}

export function formatDateRange(start: string, end: string | null) {
  if (!end || end === start) return formatDate(start);
  return `${formatDate(start)} – ${formatDate(end)}`;
}

/** Splits a multi-line text field into trimmed, non-empty lines. */
export function lines(text: string) {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ---------- contact links ----------

/**
 * wa.me needs the full international number, digits only. Without a separate
 * WhatsApp number, the main phone number is used (a Nepal mobile usually has WhatsApp).
 */
export function whatsappLink(settings: SiteSettings, courseTitle?: string) {
  const digits = (settings.whatsapp || settings.phone).replace(/\D/g, "");
  if (!digits) return null;
  const text = courseTitle
    ? `Hello QST, I'd like to know more about the ${courseTitle} course.`
    : "Hello QST, I'd like to know more about your courses.";
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function telLink(settings: SiteSettings) {
  const number = settings.phone.replace(/[^\d+]/g, "");
  return number ? `tel:${number}` : null;
}

export function mailLink(settings: SiteSettings, courseTitle?: string) {
  if (!settings.email) return null;
  const subject = courseTitle ? `Enquiry: ${courseTitle}` : "Course enquiry";
  return `mailto:${settings.email}?subject=${encodeURIComponent(subject)}`;
}
