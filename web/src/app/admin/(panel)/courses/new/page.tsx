import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import type { Category, SalesRep, Trainer } from "@/lib/types";
import { CourseEditor } from "../course-editor";

export const metadata: Metadata = { title: "Add course" };

export default async function NewCourse() {
  const { db } = await requireStaff();
  const [categories, trainers, salesReps] = await Promise.all([
    db.from("categories").select("*").order("sort_order"),
    db.from("trainers").select("*").order("sort_order"),
    db.from("sales_reps").select("*").order("sort_order"),
  ]);

  return (
    <div className="max-w-4xl">
      <Link href="/admin/courses" className="text-sm font-medium text-ink-soft hover:text-crimson">
        ← Courses
      </Link>
      <h1 className="mt-3 mb-6 text-2xl font-bold sm:text-3xl">Add course</h1>
      <CourseEditor
        course={null}
        categories={(categories.data ?? []) as Category[]}
        trainers={(trainers.data ?? []) as Trainer[]}
        assignedTrainerIds={[]}
        salesReps={(salesReps.data ?? []) as SalesRep[]}
      />
    </div>
  );
}
