import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { awardingFor } from "./awarding";
import { publicClient } from "./supabase/clients";
import type {
  Accreditation,
  Batch,
  Category,
  Client,
  Course,
  CourseDocument,
  CourseWithCategory,
  SalesRep,
  SiteSettings,
  Testimonial,
  Trainer,
} from "./types";

/**
 * Public, cached reads. Everything is tagged CONTENT_TAG; the admin panel
 * expires that tag whenever staff save a change, so the site updates at once.
 */
export const CONTENT_TAG = "content";

const EMPTY_SETTINGS: SiteSettings = {
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  map_url: "",
  hours: "",
  facebook_url: "",
  instagram_url: "",
  linkedin_url: "",
  verify_url: "",
};

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  const { data } = await publicClient().from("site_settings").select("*").eq("id", 1).maybeSingle();
  return { ...EMPTY_SETTINGS, ...(data ?? {}) };
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  const { data, error } = await publicClient().from("categories").select("*").order("sort_order");
  if (error) throw new Error(error.message);
  return data;
}

/** All published courses with their category, in display order. */
export async function getCourses(): Promise<CourseWithCategory[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  const [{ data, error }, accreditations] = await Promise.all([
    publicClient()
      .from("courses")
      .select("*, category:categories(*)")
      .eq("status", "published")
      .order("sort_order")
      .order("title"),
    getAccreditations(),
  ]);
  if (error) throw new Error(error.message);
  return (data as CourseWithCategory[])
    .map((c) => ({ ...c, awarding: awardingFor(c.awarding_body, accreditations) }))
    .sort((a, b) => a.category.sort_order - b.category.sort_order);
}

export type CourseDetail = {
  course: CourseWithCategory;
  batches: Batch[];
  trainers: Trainer[];
  testimonials: Testimonial[];
  related: CourseWithCategory[];
  salesRep: SalesRep | null;
  documents: CourseDocument[];
};

export async function getCourseDetail(
  categorySlug: string,
  courseSlug: string,
): Promise<CourseDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);

  const courses = await getCourses();
  const course = courses.find((c) => c.slug === courseSlug && c.category.slug === categorySlug);
  if (!course) return null;

  const db = publicClient();
  const today = new Date().toISOString().slice(0, 10);
  const [batches, trainers, testimonials, salesRep, documents] = await Promise.all([
    db
      .from("batches")
      .select("*")
      .eq("course_id", course.id)
      .gte("start_date", today)
      .order("start_date"),
    db.from("course_trainers").select("trainer:trainers(*)").eq("course_id", course.id),
    db
      .from("testimonials")
      .select("*")
      .eq("course_id", course.id)
      .eq("published", true)
      .order("sort_order"),
    course.sales_rep_id
      ? db.from("sales_reps").select("*").eq("id", course.sales_rep_id).eq("active", true).maybeSingle()
      : Promise.resolve({ data: null }),
    db.from("course_documents").select("*").eq("course_id", course.id).order("sort_order").order("created_at"),
  ]);

  return {
    course,
    batches: (batches.data ?? []) as Batch[],
    trainers: ((trainers.data ?? []) as unknown as { trainer: Trainer }[])
      .map((row) => row.trainer)
      .sort((a, b) => a.sort_order - b.sort_order),
    testimonials: (testimonials.data ?? []) as Testimonial[],
    related: courses
      .filter((c) => c.category_id === course.category_id && c.id !== course.id)
      .slice(0, 4),
    salesRep: (salesRep.data ?? null) as SalesRep | null,
    documents: (documents.data ?? []) as CourseDocument[],
  };
}

export type UpcomingBatch = Batch & {
  course: Pick<Course, "title" | "slug"> & { category: Pick<Category, "slug"> };
};

export async function getUpcomingBatches(limit = 6): Promise<UpcomingBatch[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await publicClient()
    .from("batches")
    .select("*, course:courses!inner(title, slug, status, category:categories(slug))")
    .eq("course.status", "published")
    .gte("start_date", today)
    .order("start_date")
    .limit(limit);
  return (data ?? []) as unknown as UpcomingBatch[];
}

export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  const { data } = await publicClient()
    .from("testimonials")
    .select("*")
    .eq("published", true)
    .order("sort_order")
    .limit(6);
  return (data ?? []) as Testimonial[];
}

export async function getAccreditations(): Promise<Accreditation[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  const { data } = await publicClient().from("accreditations").select("*").order("sort_order");
  return (data ?? []) as Accreditation[];
}

export async function getClients(): Promise<Client[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);
  const { data } = await publicClient().from("clients").select("*").order("sort_order").order("name");
  return (data ?? []) as Client[];
}
