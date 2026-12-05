// Local end-to-end checks: access rules and admin pages.
//   node --env-file=.env.local --env-file=.env.admin.local scripts/verify.mjs [base-url]
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";

const base = process.argv[2] ?? "http://127.0.0.1:3210";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
let failed = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};

// ---- anonymous visitor ----
const anon = createClient(url, key, { auth: { persistSession: false } });
const drafts = await anon.from("courses").select("id").eq("status", "draft");
check("anon cannot see draft courses", drafts.data?.length === 0, `${drafts.data?.length} rows`);
const enq = await anon.from("enquiries").select("id");
check("anon cannot read enquiries", (enq.data ?? []).length === 0);
const ins = await anon.from("enquiries").insert({ name: "x", phone: "1234567" });
check("anon cannot insert enquiries directly", Boolean(ins.error), ins.error?.code);
const upd = await anon.from("courses").update({ title: "hacked" }).neq("title", "").select("id");
check("anon cannot edit courses", (upd.data ?? []).length === 0);
const set = await anon.from("site_settings").update({ phone: "0" }).eq("id", 1).select("id");
check("anon cannot edit settings", (set.data ?? []).length === 0);
const prof = await anon.from("profiles").select("id");
check("anon cannot list staff", (prof.data ?? []).length === 0);
const cli = await anon.from("clients").insert({ name: "x" });
check("anon cannot add clients", Boolean(cli.error), cli.error?.code);
const anyCourse = await anon.from("courses").select("id").limit(1).single();
const docIns = await anon
  .from("course_documents")
  .insert({ course_id: anyCourse.data?.id, kind: "other", file_url: "https://example.com/x.pdf" });
check("anon cannot add course documents", Boolean(docIns.error), docIns.error?.code);

// ---- signed-in staff, through the same cookie session the admin panel uses ----
const jar = new Map();
const staff = createServerClient(url, key, {
  cookies: {
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
    setAll: (list) => list.forEach(({ name, value }) => (value ? jar.set(name, value) : jar.delete(name))),
  },
});
const login = await staff.auth.signInWithPassword({
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
});
check("staff can sign in", !login.error, login.error?.message);
const all = await staff.from("courses").select("id", { count: "exact", head: true });
check("staff can see every course", (all.count ?? 0) > 6, `${all.count} courses`);

// Documents of a draft course stay hidden from visitors
const draft = await staff.from("courses").select("id").eq("status", "draft").limit(1).maybeSingle();
if (draft.data) {
  const doc = await staff
    .from("course_documents")
    .insert({ course_id: draft.data.id, kind: "other", file_url: "https://example.com/verify.pdf" })
    .select("id")
    .single();
  check("staff can add course documents", !doc.error, doc.error?.message);
  const seen = await anon.from("course_documents").select("id").eq("id", doc.data?.id);
  check("anon cannot see documents of draft courses", (seen.data ?? []).length === 0);
  if (doc.data) await staff.from("course_documents").delete().eq("id", doc.data.id);
} else {
  console.log("SKIP  draft-course document checks (no draft course)");
}

const cookie = [...jar].map(([n, v]) => `${n}=${encodeURIComponent(v)}`).join("; ");
for (const path of [
  "/admin",
  "/admin/enquiries",
  "/admin/courses",
  "/admin/courses/new",
  "/admin/categories",
  "/admin/sales-team",
  "/admin/trainers",
  "/admin/testimonials",
  "/admin/accreditations",
  "/admin/clients",
  "/admin/settings",
  "/admin/users",
]) {
  const res = await fetch(base + path, { headers: { cookie }, redirect: "manual" });
  const html = await res.text();
  const h1 = html.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1]?.replace(/<[^>]+>/g, "").trim();
  check(`admin page ${path}`, res.status === 200 && Boolean(h1), `${res.status} "${h1 ?? "no heading"}"`);
}
if (draft.data) {
  const res = await fetch(`${base}/admin/courses/${draft.data.id}`, { headers: { cookie }, redirect: "manual" });
  check("admin course editor loads", res.status === 200, String(res.status));
}
const csv = await fetch(`${base}/admin/enquiries/export`, { headers: { cookie }, redirect: "manual" });
check("CSV export for staff", csv.status === 200 && csv.headers.get("content-type")?.includes("text/csv"), String(csv.status));
const csvAnon = await fetch(`${base}/admin/enquiries/export`, { redirect: "manual" });
check("CSV export refused when signed out", csvAnon.status >= 300 && csvAnon.status < 400, String(csvAnon.status));

console.log(failed ? `\n${failed} check(s) failed` : "\nAll checks passed");
process.exit(failed ? 1 : 0);
