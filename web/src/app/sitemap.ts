import type { MetadataRoute } from "next";
import { getCategories, getCourses } from "@/lib/data";
import { SITE_URL } from "@/lib/format";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, courses] = await Promise.all([getCategories(), getCourses()]);
  return [
    ...["", "/courses", "/corporate-training", "/clients", "/about", "/contact", "/privacy"].map((path) => ({
      url: `${SITE_URL}${path}`,
    })),
    ...categories.map((c) => ({ url: `${SITE_URL}/courses/${c.slug}` })),
    ...courses.map((c) => ({
      url: `${SITE_URL}/courses/${c.category.slug}/${c.slug}`,
      lastModified: c.updated_at,
    })),
  ];
}
