"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";
import { CheckIcon } from "./icons";
import { useFormAction } from "./use-form-action";

export type CourseOption = { id: string; title: string; path: string };

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

// Forms on screen right now; the mobile contact bar hides while any is visible.
const visibleForms = new Set<Element>();

export function EnquiryForm({
  courses,
  defaultKind = "individual",
  variant = "default",
}: {
  courses: CourseOption[];
  /** Which "Who is the training for?" option starts selected. */
  defaultKind?: "individual" | "corporate";
  /** "quote": a shorter form for company group quotes, with its own title. */
  variant?: "default" | "quote";
}) {
  const quote = variant === "quote";
  const pathname = usePathname();
  // A page can hold more than one form, so field ids must be unique
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const { state, onSubmit, pending, action } = useFormAction<EnquiryState>(submitEnquiry, {
    status: "idle",
  });
  const [kind, setKind] = useState<"individual" | "corporate">(
    quote ? "corporate" : defaultKind,
  );
  const ref = useRef<HTMLDivElement>(null);

  // On a course page, the course is already chosen for the visitor.
  const currentCourse = courses.find((c) => c.path === pathname)?.id ?? "";

  // Hide the mobile contact bar while the form itself is on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const update = () => root.toggleAttribute("data-enquire-visible", visibleForms.size > 0);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) visibleForms.add(el);
      else visibleForms.delete(el);
      update();
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      visibleForms.delete(el);
      update();
    };
  }, []);

  const fieldError = (name: string) =>
    state.status === "error" && state.fields?.[name] ? (
      <p className="mt-1 text-xs text-crimson">{state.fields[name]}</p>
    ) : null;

  const participantsField = (
    <div>
      <label htmlFor={id("participants")} className="label">
        Number of participants
      </label>
      <input
        id={id("participants")}
        name="participants"
        type="number"
        min={1}
        inputMode="numeric"
        className="field"
      />
      {fieldError("participants")}
    </div>
  );

  if (state.status === "success") {
    return (
      <div ref={ref} role="status" className="card flex flex-col items-start gap-3 p-8 text-ink">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky text-ink">
          <CheckIcon />
        </span>
        <h3 className="text-lg font-semibold">Thank you. We have your enquiry.</h3>
        <p className="prose-body">
          A member of our team will contact you shortly with dates, fees and next steps.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={
        quote
          ? "card p-6 text-ink shadow-[0_24px_60px_rgba(27,42,82,0.12)] sm:p-9"
          : "card p-6 text-ink sm:p-8"
      }
    >
      {quote && (
        <div className="mb-6">
          <h2 className="text-xl font-bold">Request a group quote</h2>
          <p className="mt-1.5 text-sm text-ink-soft">
            Tell us about your team and we&apos;ll send dates and a group fee.
          </p>
        </div>
      )}
      <form action={action} onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="source_path" value={pathname} />
        {/* Spam trap: hidden from people, tempting to bots */}
        <div className="hidden" aria-hidden="true">
          <label>
            Company website
            <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <div>
          <label htmlFor={id("name")} className="label">
            Name
          </label>
          <input id={id("name")} name="name" required autoComplete="name" className="field" />
          {fieldError("name")}
        </div>
        <div>
          <label htmlFor={id("phone")} className="label">
            Phone / WhatsApp
          </label>
          <input
            id={id("phone")}
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            placeholder="+977"
            className="field"
          />
          {fieldError("phone")}
        </div>
        <div>
          <label htmlFor={id("email")} className="label">
            Email <span className="font-normal text-ink-soft">(optional)</span>
          </label>
          <input id={id("email")} name="email" type="email" autoComplete="email" className="field" />
          {fieldError("email")}
        </div>
        {quote && participantsField}
        <div className={quote ? "sm:col-span-2" : undefined}>
          <label htmlFor={id("course")} className="label">
            Course
          </label>
          <select
            id={id("course")}
            name="course_id"
            key={currentCourse}
            defaultValue={currentCourse}
            className="field"
          >
            <option value="">General enquiry</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        {quote ? (
          <input type="hidden" name="kind" value="corporate" />
        ) : (
          <fieldset className="sm:col-span-2">
            <legend className="label">Who is the training for?</legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["individual", "Myself"],
                  ["corporate", "My company / a group"],
                ] as const
              ).map(([value, label]) => (
                <label
                  key={value}
                  className="flex cursor-pointer items-center gap-2 rounded-full border border-ink/20 px-4 py-2 text-sm has-checked:border-ink has-checked:bg-sky"
                >
                  <input
                    type="radio"
                    name="kind"
                    value={value}
                    checked={kind === value}
                    onChange={() => setKind(value)}
                    className="accent-ink"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {!quote && kind === "corporate" && participantsField}

        <div className="sm:col-span-2">
          <label htmlFor={id("message")} className="label">
            Message <span className="font-normal text-ink-soft">(optional)</span>
          </label>
          <textarea id={id("message")} name="message" rows={quote ? 2 : 3} className="field" />
        </div>

        {TURNSTILE_SITE_KEY && (
          <div className="sm:col-span-2">
            <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
            <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} data-theme="light" />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
          <button
            type="submit"
            disabled={pending}
            className={`btn btn-primary ${quote ? "w-full py-3.5" : ""}`}
          >
            {pending ? "Sending…" : "Send enquiry"}
          </button>
          {state.status === "error" && (
            <p role="alert" className="text-sm text-crimson">
              {state.message}
            </p>
          )}
        </div>
        <p className="text-xs leading-5 text-ink-soft sm:col-span-2">
          We only use your details to reply to this enquiry.
        </p>
      </form>
    </div>
  );
}
