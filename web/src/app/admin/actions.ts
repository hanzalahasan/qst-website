"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireAdmin, requireStaff } from "@/lib/auth";
import { CONTENT_TAG } from "@/lib/data";
import { slugify } from "@/lib/format";
import { serviceClient, sessionClient } from "@/lib/supabase/clients";

export type FormState = { error?: string; saved?: boolean };

const str = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const int = (form: FormData, key: string) => {
  const v = str(form, key);
  return v === "" || Number.isNaN(Number(v)) ? null : Math.trunc(Number(v));
};

/** Public pages are cached; this makes them pick up the change immediately. */
function publish() {
  updateTag(CONTENT_TAG);
}

// ---------- sign in / out ----------

export async function signIn(_prev: FormState, form: FormData): Promise<FormState> {
  const db = await sessionClient();
  const { error } = await db.auth.signInWithPassword({
    email: str(form, "email"),
    password: String(form.get("password") ?? ""),
  });
  if (error) return { error: "Email or password is incorrect." };
  redirect("/admin");
}

export async function signOut() {
  const db = await sessionClient();
  await db.auth.signOut();
  redirect("/admin/login");
}

// ---------- uploads ----------

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const UPLOAD_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

/** Stores an uploaded file in the public media bucket and returns its URL. */
async function upload(db: SupabaseClient, file: FormDataEntryValue | null, folder: string) {
  if (!(file instanceof File) || file.size === 0) return null;
  const ext = UPLOAD_TYPES[file.type];
  if (!ext) throw new Error("Files must be JPG, PNG, WebP or PDF.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Files must be 10 MB or smaller.");
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await db.storage.from("media").upload(path, file, { contentType: file.type });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return db.storage.from("media").getPublicUrl(path).data.publicUrl;
}

// ---------- courses ----------

const outlineSchema = z.array(
  z.object({ title: z.string().trim().min(1), topics: z.array(z.string().trim().min(1)) }),
);
const modesSchema = z.array(
  z.object({
    mode: z.enum(["classroom", "online", "blended"]),
    price: z.number().nonnegative().nullable(),
    note: z.string().trim(),
  }),
);
const faqsSchema = z.array(z.object({ q: z.string().trim().min(1), a: z.string().trim().min(1) }));

function parseJson<T>(form: FormData, key: string, schema: z.ZodType<T>, label: string): T {
  try {
    return schema.parse(JSON.parse(String(form.get(key) ?? "[]")));
  } catch {
    throw new Error(`${label} has an empty or invalid entry.`);
  }
}

export async function saveCourse(_prev: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireStaff();
  const id = str(form, "id");
  const title = str(form, "title");
  if (!title) return { error: "The course needs a title." };
  const categoryId = str(form, "category_id");
  if (!categoryId) return { error: "Choose a category." };

  const priceDisplay = str(form, "price_display") || "on_request";
  const priceRaw = str(form, "price_npr");
  const price = priceRaw === "" ? null : Number(priceRaw);
  if (price != null && (Number.isNaN(price) || price < 0)) {
    return { error: "The price must be a number." };
  }
  if (priceDisplay !== "on_request" && price == null) {
    return { error: "Enter a price, or set the price display to “On request”." };
  }

  let row: Record<string, unknown>;
  try {
    row = {
      title,
      slug: slugify(str(form, "slug") || title),
      category_id: categoryId,
      status: str(form, "status") === "published" ? "published" : "draft",
      featured: form.get("featured") === "on",
      sort_order: int(form, "sort_order") ?? 0,
      summary: str(form, "summary"),
      overview: str(form, "overview"),
      audience: str(form, "audience"),
      entry_requirements: str(form, "entry_requirements"),
      duration: str(form, "duration"),
      level: str(form, "level"),
      language: str(form, "language"),
      outline: parseJson(form, "outline", outlineSchema, "The course outline"),
      delivery_modes: parseJson(form, "delivery_modes", modesSchema, "Delivery modes"),
      price_display: priceDisplay,
      price_npr: price,
      price_note: str(form, "price_note"),
      awarding_body: str(form, "awarding_body"),
      certificate_type: str(form, "certificate_type") === "accredited" ? "accredited" : "completion",
      certificate_details: str(form, "certificate_details"),
      certificate_validity: str(form, "certificate_validity"),
      assessment: str(form, "assessment"),
      faqs: parseJson(form, "faqs", faqsSchema, "The FAQ list"),
      seo_title: str(form, "seo_title"),
      seo_description: str(form, "seo_description"),
      sales_rep_id: str(form, "sales_rep_id") || null,
      recognition: str(form, "recognition") === "international" ? "international" : "local",
      audience_type: (["individual", "corporate"] as const).find((v) => v === str(form, "audience_type")) ?? "both",
      duration_days: (() => {
        const v = str(form, "duration_days");
        const n = Number(v);
        return v === "" || Number.isNaN(n) || n <= 0 ? null : n;
      })(),
    };

    // Each file field replaces the stored file only when a new one is chosen;
    // the matching "remove" checkbox clears it.
    for (const [field, column] of [
      ["hero_image", "hero_image_url"],
      ["certificate_image", "certificate_image_url"],
      ["brochure", "brochure_url"],
    ] as const) {
      const url = await upload(db, form.get(field), "courses");
      if (url) row[column] = url;
      else if (form.get(`remove_${field}`) === "on") row[column] = "";
    }
  } catch (e) {
    return { error: (e as Error).message };
  }

  const query = id
    ? db.from("courses").update(row).eq("id", id).select("id").single()
    : db.from("courses").insert(row).select("id").single();
  const { data, error } = await query;
  if (error) {
    return {
      error:
        error.code === "23505"
          ? "Another course already uses this web address (slug). Change the slug."
          : error.message,
    };
  }

  // Trainers assigned to this course
  const trainerIds = form.getAll("trainer_ids").map(String);
  await db.from("course_trainers").delete().eq("course_id", data.id);
  if (trainerIds.length > 0) {
    await db
      .from("course_trainers")
      .insert(trainerIds.map((trainer_id) => ({ course_id: data.id, trainer_id })));
  }

  publish();
  if (!id) redirect(`/admin/courses/${data.id}?created=1`);
  return { saved: true };
}

export async function duplicateCourse(form: FormData) {
  const { db } = await requireStaff();
  const { data: source } = await db.from("courses").select("*").eq("id", str(form, "id")).single();
  if (!source) redirect("/admin/courses");
  const rest = { ...source };
  for (const key of ["id", "created_at", "updated_at"]) delete rest[key];
  const { data } = await db
    .from("courses")
    .insert({
      ...rest,
      title: `${source.title} (copy)`,
      slug: `${source.slug}-copy-${Date.now().toString(36)}`,
      status: "draft",
      featured: false,
    })
    .select("id")
    .single();
  redirect(data ? `/admin/courses/${data.id}` : "/admin/courses");
}

export async function deleteCourse(form: FormData) {
  const { db } = await requireStaff();
  await db.from("courses").delete().eq("id", str(form, "id"));
  publish();
  redirect("/admin/courses");
}

// ---------- batches ----------

export async function saveBatch(form: FormData) {
  const { db } = await requireStaff();
  const id = str(form, "id");
  const startDate = str(form, "start_date");
  if (!startDate) return;
  const row = {
    course_id: str(form, "course_id"),
    start_date: startDate,
    end_date: str(form, "end_date") || null,
    schedule: str(form, "schedule"),
    mode: str(form, "mode") || "classroom",
    location: str(form, "location"),
    seats: int(form, "seats"),
    status: str(form, "status") || "open",
  };
  if (id) await db.from("batches").update(row).eq("id", id);
  else await db.from("batches").insert(row);
  publish();
}

export async function deleteBatch(form: FormData) {
  const { db } = await requireStaff();
  await db.from("batches").delete().eq("id", str(form, "id"));
  publish();
}

// ---------- course documents ----------

const DOCUMENT_KINDS = ["outline", "certificate", "brochure", "other"] as const;

export async function addDocument(_prev: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireStaff();
  const kind = DOCUMENT_KINDS.find((k) => k === str(form, "kind"));
  if (!kind) return { error: "Choose a document type." };
  let url: string | null;
  try {
    url = await upload(db, form.get("file"), "documents");
  } catch (e) {
    return { error: (e as Error).message };
  }
  if (!url) return { error: "Choose a file to upload." };
  const { error } = await db.from("course_documents").insert({
    course_id: str(form, "course_id"),
    kind,
    title: str(form, "title"),
    file_url: url,
    sort_order: int(form, "sort_order") ?? 0,
  });
  if (error) return { error: error.message };
  publish();
  return { saved: true };
}

export async function deleteDocument(form: FormData) {
  const { db } = await requireStaff();
  const { data } = await db
    .from("course_documents")
    .delete()
    .eq("id", str(form, "id"))
    .select("file_url")
    .maybeSingle();
  // Remove the stored file too
  const path = data?.file_url.split("/storage/v1/object/public/media/")[1];
  if (path) await db.storage.from("media").remove([decodeURIComponent(path)]);
  publish();
}

// ---------- simple lists: categories, trainers, testimonials, accreditations ----------

type FieldKind = "text" | "int" | "bool" | "nullable";
const SIMPLE_TABLES = {
  categories: {
    name: "text",
    slug: "text",
    description: "text",
    sort_order: "int",
  },
  trainers: { name: "text", title: "text", bio: "text", sort_order: "int" },
  testimonials: {
    name: "text",
    role: "text",
    quote: "text",
    course_id: "nullable",
    published: "bool",
    sort_order: "int",
  },
  accreditations: { name: "text", verify_url: "text", sort_order: "int" },
  clients: { name: "text", website_url: "text", sort_order: "int" },
  sales_reps: {
    name: "text",
    title: "text",
    location: "text",
    phone: "text",
    whatsapp: "text",
    email: "text",
    active: "bool",
    sort_order: "int",
  },
} satisfies Record<string, Record<string, FieldKind>>;

/** Which column, if any, holds an uploaded image for each simple table. */
const SIMPLE_UPLOADS: Partial<Record<keyof typeof SIMPLE_TABLES, string>> = {
  categories: "hero_image_url",
  trainers: "photo_url",
  accreditations: "logo_url",
  clients: "logo_url",
  sales_reps: "photo_url",
};

function simpleTable(form: FormData) {
  const table = str(form, "_table") as keyof typeof SIMPLE_TABLES;
  if (!(table in SIMPLE_TABLES)) throw new Error("Unknown table");
  return table;
}

export async function saveRow(_prev: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireStaff();
  const table = simpleTable(form);
  const id = str(form, "id");

  const row: Record<string, unknown> = {};
  for (const [field, kind] of Object.entries(SIMPLE_TABLES[table]) as [string, FieldKind][]) {
    if (kind === "int") row[field] = int(form, field) ?? 0;
    else if (kind === "bool") row[field] = form.get(field) === "on";
    else if (kind === "nullable") row[field] = str(form, field) || null;
    else row[field] = str(form, field);
  }
  if (!row.name) return { error: "A name is required." };
  if (table === "categories") row.slug = slugify(String(row.slug || row.name));
  if (table === "testimonials" && !row.quote) return { error: "The quote is required." };

  const uploadColumn = SIMPLE_UPLOADS[table];
  if (uploadColumn) {
    try {
      const url = await upload(db, form.get("image"), table);
      if (url) row[uploadColumn] = url;
      else if (form.get("remove_image") === "on") row[uploadColumn] = "";
    } catch (e) {
      return { error: (e as Error).message };
    }
  }

  const { error } = id
    ? await db.from(table).update(row).eq("id", id)
    : await db.from(table).insert(row);
  if (error) {
    return {
      error: error.code === "23505" ? "That web address (slug) is already in use." : error.message,
    };
  }
  publish();
  return { saved: true };
}

export async function deleteRow(_prev: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireStaff();
  const table = simpleTable(form);
  const { error } = await db.from(table).delete().eq("id", str(form, "id"));
  if (error) {
    return {
      error:
        error.code === "23503"
          ? "This category still has courses. Move or delete them first."
          : error.message,
    };
  }
  publish();
  return { saved: true };
}

// ---------- settings ----------

const SETTINGS_FIELDS = [
  "phone",
  "whatsapp",
  "email",
  "address",
  "map_url",
  "hours",
  "facebook_url",
  "instagram_url",
  "linkedin_url",
  "verify_url",
] as const;

export async function saveSettings(_prev: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireStaff();
  const row = Object.fromEntries(SETTINGS_FIELDS.map((f) => [f, str(form, f)]));
  const digits = row.whatsapp.replace(/\D/g, "");
  if (row.whatsapp && digits.length < 8) {
    return { error: "Enter the WhatsApp number in full, with country code, e.g. +977 98XXXXXXXX." };
  }
  const { error } = await db.from("site_settings").update(row).eq("id", 1);
  if (error) return { error: error.message };
  publish();
  return { saved: true };
}

// ---------- enquiries ----------

export async function updateEnquiry(_prev: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireStaff();
  const status = z.enum(["new", "contacted", "enrolled", "closed"]).safeParse(str(form, "status"));
  if (!status.success) return { error: "Unknown status." };
  const { error } = await db
    .from("enquiries")
    .update({ status: status.data, notes: str(form, "notes") })
    .eq("id", str(form, "id"));
  if (error) return { error: error.message };
  return { saved: true };
}

export async function deleteEnquiry(_prev: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const { error } = await db.from("enquiries").delete().eq("id", str(form, "id"));
  if (error) return { error: error.message };
  return { saved: true };
}

// ---------- staff accounts (admins only) ----------

export async function createStaff(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const email = str(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const fullName = str(form, "full_name");
  const role = str(form, "role") === "admin" ? "admin" : "editor";
  if (!z.email().safeParse(email).success) return { error: "Enter a valid email address." };
  if (password.length < 10) return { error: "The password must be at least 10 characters." };

  const service = serviceClient();
  const { data, error } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !data.user) return { error: error?.message ?? "Could not create the account." };
  const { error: profileError } = await service
    .from("profiles")
    .insert({ id: data.user.id, full_name: fullName, role });
  if (profileError) {
    await service.auth.admin.deleteUser(data.user.id);
    return { error: profileError.message };
  }
  return { saved: true };
}

export async function removeStaff(_prev: FormState, form: FormData): Promise<FormState> {
  const { staff } = await requireAdmin();
  const id = str(form, "id");
  if (id === staff.id) return { error: "You can't remove your own account." };
  const { error } = await serviceClient().auth.admin.deleteUser(id);
  if (error) return { error: error.message };
  return { saved: true };
}
