"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";
import { CheckIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";
import { useFormAction } from "./use-form-action";

export type CardContact = {
  /** Set when the course has a sales person; otherwise the card shows QST itself. */
  repId: string | null;
  name: string;
  title: string;
  location: string;
  photoUrl: string;
  tel: string | null;
  whatsapp: string | null;
  mail: string | null;
};

const COUNTRY_CODES = [
  ["+977", "Nepal"],
  ["+91", "India"],
  ["+974", "Qatar"],
  ["+971", "UAE"],
  ["+966", "Saudi Arabia"],
  ["+965", "Kuwait"],
  ["+968", "Oman"],
  ["+973", "Bahrain"],
  ["+60", "Malaysia"],
  ["+44", "UK"],
  ["+1", "USA / Canada"],
] as const;

/** Sticky card beside a course: who to talk to, one-tap contact, and a call-back form. */
export function ContactCard({
  contact,
  courseId,
  courseTitle,
}: {
  contact: CardContact;
  courseId: string;
  courseTitle: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { state, onSubmit, pending, action } = useFormAction<EnquiryState>(submitEnquiry, {
    status: "idle",
  });
  const fieldError = (name: string) =>
    state.status === "error" && state.fields?.[name] ? (
      <p className="mt-1 text-xs text-crimson">{state.fields[name]}</p>
    ) : null;

  const iconButton =
    "flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg text-xs font-semibold transition-colors";

  return (
    <div className="rounded-xl bg-mist p-5 sm:p-6">
      <div className="flex gap-4">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-line bg-white">
          {contact.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin upload of unknown size
            <img src={contact.photoUrl} alt="" className="h-full w-full object-cover object-top" />
          ) : (
            <Image
              src="/qst-logo.png"
              alt=""
              width={1100}
              height={617}
              className="absolute inset-0 m-auto h-auto w-[80%]"
            />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">
            {contact.repId ? "Your course advisor" : "Talk to us"}
          </p>
          <p className="mt-1 text-lg leading-tight font-bold">{contact.name}</p>
          {contact.title && <p className="mt-0.5 text-sm text-ink-soft">{contact.title}</p>}
          {contact.location && (
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink-soft">
              <PinIcon width={15} height={15} />
              {contact.location}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex gap-2.5">
        {contact.tel && (
          <a href={contact.tel} aria-label={`Call ${contact.name}`} className={`${iconButton} bg-brand text-white hover:bg-brand-dark`}>
            <PhoneIcon width={18} height={18} /> Call
          </a>
        )}
        {contact.whatsapp && (
          <a
            href={contact.whatsapp}
            target="_blank"
            rel="noopener"
            aria-label={`WhatsApp ${contact.name}`}
            className={`${iconButton} bg-[#25d366] text-white hover:bg-[#1fb956]`}
          >
            <WhatsAppIcon width={18} height={18} /> WhatsApp
          </a>
        )}
        {contact.mail && (
          <a
            href={contact.mail}
            aria-label={`Email ${contact.name}`}
            className={`${iconButton} border border-ink/80 bg-white text-ink hover:bg-ink hover:text-white`}
          >
            <MailIcon width={18} height={18} /> Email
          </a>
        )}
      </div>

      {state.status === "success" ? (
        <div role="status" className="mt-5 rounded-lg bg-white p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold">
            <CheckIcon className="text-whatsapp" /> Request received
          </p>
          <p className="mt-1 text-ink-soft">
            {contact.repId ? contact.name.split(" ")[0] : "Our team"} will call you back shortly.
          </p>
        </div>
      ) : open ? (
        <form action={action} onSubmit={onSubmit} className="mt-5 grid gap-3">
          <input type="hidden" name="course_id" value={courseId} />
          <input type="hidden" name="sales_rep_id" value={contact.repId ?? ""} />
          <input type="hidden" name="source_path" value={pathname} />
          <input type="hidden" name="kind" value="individual" />
          <div className="hidden" aria-hidden="true">
            <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
          </div>

          <div>
            <label htmlFor="cb-name" className="sr-only">Your name</label>
            <input id="cb-name" name="name" required autoComplete="name" placeholder="Your name *" className="field py-3" autoFocus />
            {fieldError("name")}
          </div>
          <div>
            <label htmlFor="cb-email" className="sr-only">Your email</label>
            <input id="cb-email" name="email" type="email" autoComplete="email" placeholder="Your email" className="field py-3" />
            {fieldError("email")}
          </div>
          <div>
            <div className="grid grid-cols-[6.5rem_1fr] gap-2">
              <label htmlFor="cb-country" className="sr-only">Country code</label>
              <select id="cb-country" name="phone_country" defaultValue="+977" className="field px-2.5 py-3">
                {COUNTRY_CODES.map(([code, country]) => (
                  <option key={code} value={code}>
                    {code} {country}
                  </option>
                ))}
              </select>
              <label htmlFor="cb-phone" className="sr-only">Phone number</label>
              <input id="cb-phone" name="phone" type="tel" required autoComplete="tel-national" inputMode="tel" placeholder="Phone number *" className="field py-3" />
            </div>
            {fieldError("phone")}
          </div>
          <div>
            <label htmlFor="cb-message" className="sr-only">Message</label>
            <textarea
              id="cb-message"
              name="message"
              rows={3}
              defaultValue={`Hello, I am interested in the ${courseTitle} course. Please contact me.`}
              className="field py-3"
            />
          </div>
          <button type="submit" disabled={pending} className="btn btn-primary w-full py-3 tracking-wide uppercase">
            {pending ? "Sending…" : "Request a call back"}
          </button>
          {state.status === "error" && (
            <p role="alert" className="text-sm text-crimson">{state.message}</p>
          )}
          <p className="text-xs leading-5 text-ink-soft">
            By sending this form you agree that QST Training Center contacts you about your request.
          </p>
        </form>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="btn btn-primary mt-5 w-full py-3 tracking-wide uppercase">
          Request a call back
        </button>
      )}
    </div>
  );
}
