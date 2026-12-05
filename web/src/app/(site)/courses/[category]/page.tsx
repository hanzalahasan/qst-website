import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CourseBrowser } from "@/components/course-browser";
import { PageHeader } from "@/components/page-header";
import { getCategories, getCourses } from "@/lib/data";

type Props = PageProps<"/courses/[category]">;

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const category = (await getCategories()).find((c) => c.slug === slug);
  if (!category) return {};
  return {
    title: `${category.name} Courses in Kathmandu`,
    description: category.description,
    alternates: { canonical: `/courses/${category.slug}` },
  };
}

async function CategoryContent({ params }: Pick<Props, "params">) {
  const { category: slug } = await params;
  const [categories, courses] = await Promise.all([getCategories(), getCourses()]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();
  const inCategory = courses.filter((c) => c.category_id === category.id);

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Courses", href: "/courses" }, { label: category.name }]}
        eyebrow="Courses"
        title={category.name}
        intro={category.description}
      />
      <section className="container-page pt-8 pb-12 sm:pt-10 sm:pb-16">
        {inCategory.length > 0 ? (
          <Suspense fallback={<div className="min-h-96" />}>
            <CourseBrowser courses={inCategory} />
          </Suspense>
        ) : (
          <div className="card p-8">
            <p className="text-base font-semibold">Courses in this category are coming soon.</p>
            <p className="mt-2 text-sm text-ink-soft">
              <a href="#enquire" className="font-semibold text-brand">
                Send us an enquiry
              </a>{" "}
              and we&apos;ll tell you what we can run for you.
            </p>
          </div>
        )}
      </section>
    </>
  );
}

export default function CategoryPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-mist" />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}
