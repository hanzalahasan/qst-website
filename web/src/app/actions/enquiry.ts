"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { Resend } from "resend";
import { z } from "zod";
import { SITE_NAME, SITE_URL } from "@/lib/format";
import { serviceClient } from "@/lib/supabase/clients";

export type EnquiryState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; message: string; fields?: Record<string, string> };

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s()-]{6,19}$/, "Please enter a valid phone number"),
  email: z.union([z.literal(""), z.email("Please enter a valid email address")]),
  course_id: z.union([z.literal(""), z.uuid()]),
  sales_rep_id: z.union([z.literal(""), z.uuid()]),
  kind: z.enum(["individual", "corporate"]),
  participants: z.union([z.literal(""), z.coerce.number().int().min(1).max(10000)]),
  message: z.string().trim().max(2000),
  source_path: z.string().max(300),
});

const RATE_LIMIT = 5; // enquiries per address
const RATE_WINDOW_MINUTES = 10;

async function verifyTurnstile(token: string, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // not configured (local development)
  if (!token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  const data = (await res.json()) as { success: boolean };
  return data.success;
}

export async function submitEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  const text = (key: string) => String(form.get(key) ?? "");

  // Honeypot: real visitors never see or fill this field. Pretend it worked.
  if (text("company_website")) return { status: "success" };

  // The call-back form sends the country code separately
  const country = text("phone_country").trim();
  const rawPhone = text("phone").trim();
  const phone =
    country && rawPhone && !rawPhone.startsWith("+")
      ? `${country} ${rawPhone.replace(/^0+/, "")}`
      : rawPhone;

  const parsed = schema.safeParse({
    name: text("name"),
    phone,
    email: text("email").trim(),
    course_id: text("course_id"),
    sales_rep_id: text("sales_rep_id"),
    kind: text("kind") || "individual",
    participants: text("participants").trim(),
    message: text("message"),
    source_path: text("source_path"),
  });
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      fields[key] ??= issue.message;
    }
    return { status: "error", message: "Please check the highlighted fields.", fields };
  }
  const input = parsed.data;

  const requestHeaders = await headers();
  const ip = (requestHeaders.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const ipHash = createHash("sha256")
    .update(`${ip}:${process.env.SUPABASE_SECRET_KEY ?? ""}`)
    .digest("hex");

  if (!(await verifyTurnstile(text("cf-turnstile-response"), ip))) {
    return { status: "error", message: "We couldn't confirm you're not a robot. Please try again." };
  }

  const db = serviceClient();

  const since = new Date(Date.now() - RATE_WINDOW_MINUTES * 60_000).toISOString();
  const { count } = await db
    .from("enquiries")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if ((count ?? 0) >= RATE_LIMIT) {
    return {
      status: "error",
      message: "You've sent several enquiries already. Please call or WhatsApp us instead.",
    };
  }

  // The course decides the sales person; a rep id sent from the page is only
  // used for general enquiries made from that rep's card.
  let courseTitle = "";
  let salesRepId: string | null = null;
  if (input.course_id) {
    const { data } = await db
      .from("courses")
      .select("title, sales_rep_id")
      .eq("id", input.course_id)
      .maybeSingle();
    courseTitle = data?.title ?? "";
    salesRepId = data?.sales_rep_id ?? null;
  }
  if (!salesRepId && input.sales_rep_id) salesRepId = input.sales_rep_id;
  let repEmail = "";
  if (salesRepId) {
    const { data } = await db.from("sales_reps").select("email").eq("id", salesRepId).maybeSingle();
    if (!data) salesRepId = null;
    repEmail = data?.email ?? "";
  }

  const { error } = await db.from("enquiries").insert({
    name: input.name,
    phone: input.phone,
    email: input.email,
    course_id: courseTitle ? input.course_id : null,
    course_title: courseTitle,
    kind: input.kind,
    participants: input.participants === "" ? null : input.participants,
    message: input.message,
    source_path: input.source_path,
    sales_rep_id: salesRepId,
    ip_hash: ipHash,
  });
  if (error) {
    console.error("Enquiry insert failed:", error.message);
    return {
      status: "error",
      message: "Sorry, something went wrong on our side. Please call or WhatsApp us.",
    };
  }

  // The enquiry is saved; a failed notification email must not lose it.
  try {
    await notifyStaff({ ...input, courseTitle, repEmail });
  } catch (e) {
    console.error("Enquiry notification email failed:", e);
  }

  return { status: "success" };
}

async function notifyStaff(
  e: z.infer<typeof schema> & { courseTitle: string; repEmail: string },
) {
  const apiKey = process.env.RESEND_API_KEY;
  // The office inbox, plus the course's sales person when there is one
  const to = [
    ...(process.env.ENQUIRY_NOTIFY_EMAIL ?? "").split(","),
    e.repEmail,
  ]
    .map((s) => s.trim())
    .filter((s, i, all) => s && all.indexOf(s) === i);
  if (!apiKey || to.length === 0) return;

  const rows = [
    ["Name", e.name],
    ["Phone", e.phone],
    ["Email", e.email || "(not given)"],
    ["Course", e.courseTitle || "General enquiry"],
    ["Type", e.kind === "corporate" ? "Corporate / group" : "Individual"],
    ["Participants", e.participants === "" ? "(not given)" : String(e.participants)],
    ["Message", e.message || "(none)"],
    ["Page", e.source_path],
  ];

  const { error } = await new Resend(apiKey).emails.send({
    from: process.env.ENQUIRY_FROM_EMAIL ?? `${SITE_NAME} <onboarding@resend.dev>`,
    to,
    replyTo: e.email || undefined,
    subject: `New enquiry: ${e.courseTitle || "General"} (${e.name})`,
    text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nOpen the inbox: ${SITE_URL}/admin/enquiries`,
  });
  if (error) throw new Error(error.message);
}
