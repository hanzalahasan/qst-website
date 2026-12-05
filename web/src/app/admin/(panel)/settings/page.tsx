import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { saveSettings } from "../../actions";
import { ActionForm, SubmitButton } from "../../ui";

export const metadata: Metadata = { title: "Site settings" };

const FIELDS: { name: string; label: string; hint?: string; type?: string; wide?: boolean }[] = [
  { name: "phone", label: "Phone", hint: "Used for the Call buttons." },
  {
    name: "whatsapp",
    label: "WhatsApp number",
    hint: "Full number with country code, e.g. +977 98XXXXXXXX. WhatsApp buttons stay hidden until this is set.",
  },
  { name: "email", label: "Email", type: "email" },
  { name: "hours", label: "Opening hours", hint: "e.g. Sunday – Friday, 9am – 6pm" },
  { name: "address", label: "Address", wide: true },
  { name: "map_url", label: "Google Maps link", type: "url", wide: true },
  { name: "facebook_url", label: "Facebook page", type: "url" },
  { name: "instagram_url", label: "Instagram", type: "url" },
  { name: "linkedin_url", label: "LinkedIn", type: "url" },
  { name: "verify_url", label: "Certificate verification link", type: "url" },
];

export default async function SettingsAdmin() {
  const { db } = await requireStaff();
  const { data } = await db.from("site_settings").select("*").eq("id", 1).single();

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold sm:text-3xl">Site settings</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Contact details used across the website: header, footer, course pages and the enquiry section.
      </p>
      <ActionForm action={saveSettings} className="card mt-6 grid gap-4 p-6 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <label key={f.name} className={`block ${f.wide ? "sm:col-span-2" : ""}`}>
            <span className="label">{f.label}</span>
            <input name={f.name} type={f.type ?? "text"} defaultValue={data?.[f.name] ?? ""} className="field" />
            {f.hint && <span className="mt-1 block text-xs text-ink-soft">{f.hint}</span>}
          </label>
        ))}
        <div className="sm:col-span-2">
          <SubmitButton>Save settings</SubmitButton>
        </div>
      </ActionForm>
    </div>
  );
}
