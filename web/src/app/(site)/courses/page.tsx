import type { Metadata } from "next";
import { Suspense } from "react";
import { CourseBrowser } from "@/components/course-browser";
import { PageHeader } from "@/components/page-header";
import { getCategories, getCourses } from "@/lib/data";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Browse health and safety, first aid, fire safety, food safety and ISO courses at QST Training Center, Kathmandu. Classroom, online and on-site training.",
  alternates: { canonical: "/courses" },
};

export default async function CoursesPage() {
  const [courses, categories] = await Promise.all([getCourses(), getCategories()]);
  const used = categories.filter((cat) => courses.some((c) => c.category_id === cat.id));

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Courses" }]}
        title="Courses"
        intro="Filter by category, certification, awarding body, delivery mode and more. Every course page shows the outline, certificate, fees and how to enquire."
      />
      <section className="container-page pt-8 pb-12 sm:pt-10 sm:pb-16">
        <Suspense fallback={<div className="min-h-96" />}>
          <CourseBrowser courses={courses} categories={used} />
        </Suspense>
      </section>
    </>
  );
}
