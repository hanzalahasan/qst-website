"use client";

import { useState } from "react";
import { useFormAction } from "@/components/use-form-action";
import type {
  Category,
  Course,
  DeliveryMode,
  Faq,
  Mode,
  OutlineModule,
  PriceDisplay,
  SalesRep,
  Trainer,
} from "@/lib/types";
import { MODE_LABEL } from "@/lib/types";
import { saveCourse } from "../../actions";
import { PendingContext, SubmitButton } from "../../ui";

const MODES: Mode[] = ["classroom", "online", "blended"];

function Panel({
  id,
  title,
  hint,
  children,
}: {
  id: string;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="card scroll-mt-24 p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      {hint && <p className="mt-1 text-sm text-ink-soft">{hint}</p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({
  label,
  hint,
  wide,
  children,
}: {
  label: string;
  hint?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
    </label>
  );
}

function FileField({
  name,
  label,
  current,
  accept,
}: {
  name: string;
  label: string;
  current: string;
  accept: string;
}) {
  return (
    <div>
      <span className="label">{label}</span>
      <input type="file" name={name} accept={accept} className="block w-full text-sm" />
      {current && (
        <p className="mt-2 flex flex-wrap items-center gap-4 text-xs">
          <a href={current} target="_blank" rel="noopener" className="font-medium text-crimson">
            View current file
          </a>
          <label className="flex items-center gap-1.5 text-ink-soft">
            <input type="checkbox" name={`remove_${name}`} /> Remove
          </label>
        </p>
      )}
    </div>
  );
}

const removeButton = "text-xs font-medium text-crimson hover:underline";
const addButton = "btn btn-outline min-h-9 px-4 py-1.5 text-xs";

export function CourseEditor({
  course,
  categories,
  trainers,
  assignedTrainerIds,
  salesReps,
}: {
  course: Course | null;
  categories: Category[];
  trainers: Trainer[];
  assignedTrainerIds: string[];
  salesReps: SalesRep[];
}) {
  const { state, onSubmit, pending, action } = useFormAction(saveCourse, {});

  // Repeating lists are edited here and sent to the server as JSON.
  const [outline, setOutline] = useState<{ title: string; topics: string }[]>(
    (course?.outline ?? []).map((m: OutlineModule) => ({
      title: m.title,
      topics: m.topics.join("\n"),
    })),
  );
  const [modes, setModes] = useState<{ mode: Mode; price: string; note: string }[]>(
    (course?.delivery_modes ?? []).map((m: DeliveryMode) => ({
      mode: m.mode,
      price: m.price == null ? "" : String(m.price),
      note: m.note,
    })),
  );
  const [faqs, setFaqs] = useState<Faq[]>(course?.faqs ?? []);
  const [priceDisplay, setPriceDisplay] = useState<PriceDisplay>(
    course?.price_display ?? "on_request",
  );

  const patch = <T,>(list: T[], index: number, change: Partial<T>) =>
    list.map((item, i) => (i === index ? { ...item, ...change } : item));
  const without = <T,>(list: T[], index: number) => list.filter((_, i) => i !== index);

  const outlineJson = JSON.stringify(
    outline.map((m) => ({
      title: m.title,
      topics: m.topics
        .split("\n")
        .map((t) => t.trim())
        .filter(Boolean),
    })),
  );
  const modesJson = JSON.stringify(
    modes.map((m) => ({ mode: m.mode, price: m.price === "" ? null : Number(m.price), note: m.note })),
  );
  const unusedModes = MODES.filter((m) => !modes.some((x) => x.mode === m));

  return (
    <form action={action} onSubmit={onSubmit} className="grid gap-6">
      {course && <input type="hidden" name="id" value={course.id} />}
      <input type="hidden" name="outline" value={outlineJson} />
      <input type="hidden" name="delivery_modes" value={modesJson} />
      <input type="hidden" name="faqs" value={JSON.stringify(faqs)} />

      <Panel id="basics" title="Basics">
        <Field label="Course title" wide>
          <input name="title" required defaultValue={course?.title} className="field" />
        </Field>
        <Field label="Category">
          <select name="category_id" required defaultValue={course?.category_id ?? ""} className="field">
            <option value="" disabled>
              Choose…
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Web address (slug)" hint="Leave blank to create it from the title.">
          <input name="slug" defaultValue={course?.slug} className="field" />
        </Field>
        <Field label="One-line summary" hint="Shown on course cards and under the title." wide>
          <input name="summary" defaultValue={course?.summary} maxLength={200} className="field" />
        </Field>
        <Field label="Overview" hint="One paragraph per line." wide>
          <textarea name="overview" rows={5} defaultValue={course?.overview} className="field" />
        </Field>
        <Field label="Who it's for" hint="One point per line." wide>
          <textarea name="audience" rows={4} defaultValue={course?.audience} className="field" />
        </Field>
        <Field label="Entry requirements" wide>
          <textarea
            name="entry_requirements"
            rows={2}
            defaultValue={course?.entry_requirements}
            className="field"
          />
        </Field>
        <Field label="Duration" hint="As shown on the page, e.g. 1 day, 3 days, 24 hours">
          <input name="duration" defaultValue={course?.duration} className="field" />
        </Field>
        <Field label="Length in days" hint="Used by the Duration filter, e.g. 0.5, 1, 3">
          <input
            name="duration_days"
            type="number"
            min={0}
            step="0.5"
            defaultValue={course?.duration_days ?? ""}
            className="field"
          />
        </Field>
        <Field label="Level" hint="e.g. Foundation, Intermediate, Advanced">
          <input name="level" defaultValue={course?.level} className="field" />
        </Field>
        <Field label="Course type" hint="Used by the Course type filter and the menu.">
          <select name="audience_type" defaultValue={course?.audience_type ?? "both"} className="field">
            <option value="both">Individuals and companies</option>
            <option value="individual">Individuals only</option>
            <option value="corporate">Corporate / groups only</option>
          </select>
        </Field>
        <Field label="Language of teaching">
          <input name="language" defaultValue={course?.language} className="field" />
        </Field>
        <FileField
          name="hero_image"
          label="Course image (optional)"
          current={course?.hero_image_url ?? ""}
          accept="image/jpeg,image/png,image/webp"
        />
      </Panel>

      <Panel id="outline" title="Course outline" hint="Each module becomes an expandable section on the course page.">
        <div className="grid gap-4 sm:col-span-2">
          {outline.map((module, i) => (
            <div key={i} className="rounded-xl border border-line p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-crimson">Module {i + 1}</span>
                <button type="button" onClick={() => setOutline(without(outline, i))} className={removeButton}>
                  Remove
                </button>
              </div>
              <input
                aria-label={`Module ${i + 1} title`}
                placeholder="Module title"
                value={module.title}
                onChange={(e) => setOutline(patch(outline, i, { title: e.target.value }))}
                className="field mt-2"
              />
              <textarea
                aria-label={`Module ${i + 1} topics`}
                placeholder="Topics, one per line"
                rows={3}
                value={module.topics}
                onChange={(e) => setOutline(patch(outline, i, { topics: e.target.value }))}
                className="field mt-2"
              />
            </div>
          ))}
          <div>
            <button
              type="button"
              onClick={() => setOutline([...outline, { title: "", topics: "" }])}
              className={addButton}
            >
              Add module
            </button>
          </div>
        </div>
      </Panel>

      <Panel id="pricing" title="Delivery modes and price" hint="Choose how this course is offered and how its price appears on the website.">
        <div className="grid gap-3 sm:col-span-2">
          {modes.map((m, i) => (
            <div key={m.mode} className="grid gap-3 rounded-xl border border-line p-4 sm:grid-cols-[8rem_10rem_1fr_auto] sm:items-center">
              <span className="text-sm font-medium">{MODE_LABEL[m.mode]}</span>
              <input
                aria-label={`${MODE_LABEL[m.mode]} price in NPR`}
                type="number"
                min={0}
                placeholder="Price NPR (optional)"
                value={m.price}
                onChange={(e) => setModes(patch(modes, i, { price: e.target.value }))}
                className="field"
              />
              <input
                aria-label={`${MODE_LABEL[m.mode]} note`}
                placeholder="Note, e.g. At the QST centre in Naxal"
                value={m.note}
                onChange={(e) => setModes(patch(modes, i, { note: e.target.value }))}
                className="field"
              />
              <button type="button" onClick={() => setModes(without(modes, i))} className={removeButton}>
                Remove
              </button>
            </div>
          ))}
          {unusedModes.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {unusedModes.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModes([...modes, { mode: m, price: "", note: "" }])}
                  className={addButton}
                >
                  Add {MODE_LABEL[m].toLowerCase()}
                </button>
              ))}
            </div>
          )}
        </div>

        <fieldset className="sm:col-span-2">
          <legend className="label">How the price appears</legend>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["exact", "Exact price"],
                ["from", "“From” price"],
                ["on_request", "On request (hidden)"],
              ] as const
            ).map(([value, label]) => (
              <label
                key={value}
                className="flex cursor-pointer items-center gap-2 rounded-full border border-ink/20 px-4 py-2 text-sm has-checked:border-ink has-checked:bg-sky"
              >
                <input
                  type="radio"
                  name="price_display"
                  value={value}
                  checked={priceDisplay === value}
                  onChange={() => setPriceDisplay(value)}
                  className="accent-ink"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <Field
          label="Price (NPR)"
          hint={
            priceDisplay === "on_request"
              ? "Kept for your reference only. Visitors see “On request”."
              : "Shown on the course page and course cards."
          }
        >
          <input
            name="price_npr"
            type="number"
            min={0}
            step="1"
            defaultValue={course?.price_npr ?? ""}
            className="field"
          />
        </Field>
        <Field label="What the fee includes" hint="e.g. Includes materials, exam and certificate.">
          <input name="price_note" defaultValue={course?.price_note} className="field" />
        </Field>
      </Panel>

      <Panel id="certificate" title="Certificate and assessment">
        <Field label="Certification" hint="Used by the Certification filter on the courses page.">
          <select name="recognition" defaultValue={course?.recognition ?? "local"} className="field">
            <option value="local">Local (Nepal)</option>
            <option value="international">International</option>
          </select>
        </Field>
        <Field label="Certificate type">
          <select
            name="certificate_type"
            defaultValue={course?.certificate_type ?? "completion"}
            className="field"
          >
            <option value="completion">QST certificate of completion</option>
            <option value="accredited">Accredited by an awarding body</option>
          </select>
        </Field>
        <Field label="Awarding body" hint="Only for accredited courses, e.g. Highfield.">
          <input name="awarding_body" defaultValue={course?.awarding_body} className="field" />
        </Field>
        <Field label="Certificate validity" hint="e.g. Valid for 3 years">
          <input name="certificate_validity" defaultValue={course?.certificate_validity} className="field" />
        </Field>
        <Field label="Certificate details" wide>
          <input name="certificate_details" defaultValue={course?.certificate_details} className="field" />
        </Field>
        <Field label="Assessment" hint="How participants are assessed." wide>
          <textarea name="assessment" rows={2} defaultValue={course?.assessment} className="field" />
        </Field>
        <FileField
          name="certificate_image"
          label="Sample certificate image (optional)"
          current={course?.certificate_image_url ?? ""}
          accept="image/jpeg,image/png,image/webp"
        />
        <FileField
          name="brochure"
          label="Brochure PDF (optional)"
          current={course?.brochure_url ?? ""}
          accept="application/pdf"
        />
      </Panel>

      <Panel
        id="sales"
        title="Sales person"
        hint="Shown in the contact card on the course page. Enquiries for this course are assigned to them."
      >
        <Field label="Assigned to" wide>
          <select name="sales_rep_id" defaultValue={course?.sales_rep_id ?? ""} className="field">
            <option value="">No one: show the centre&apos;s main contact details</option>
            {salesReps.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
                {r.title ? ` · ${r.title}` : ""}
                {r.active ? "" : " (inactive)"}
              </option>
            ))}
          </select>
        </Field>
        {salesReps.length === 0 && (
          <p className="text-sm text-ink-soft sm:col-span-2">
            No sales people yet. Add them under <a href="/admin/sales-team" className="font-semibold text-brand">Sales team</a>.
          </p>
        )}
      </Panel>

      {trainers.length > 0 && (
        <Panel id="trainers" title="Trainers">
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            {trainers.map((t) => (
              <label
                key={t.id}
                className="flex cursor-pointer items-center gap-2 rounded-full border border-ink/20 px-4 py-2 text-sm has-checked:border-ink has-checked:bg-sky"
              >
                <input
                  type="checkbox"
                  name="trainer_ids"
                  value={t.id}
                  defaultChecked={assignedTrainerIds.includes(t.id)}
                  className="accent-ink"
                />
                {t.name}
              </label>
            ))}
          </div>
        </Panel>
      )}

      <Panel id="faq" title="Frequently asked questions">
        <div className="grid gap-4 sm:col-span-2">
          {faqs.map((faq, i) => (
            <div key={i} className="rounded-xl border border-line p-4">
              <div className="flex justify-end">
                <button type="button" onClick={() => setFaqs(without(faqs, i))} className={removeButton}>
                  Remove
                </button>
              </div>
              <input
                aria-label={`Question ${i + 1}`}
                placeholder="Question"
                value={faq.q}
                onChange={(e) => setFaqs(patch(faqs, i, { q: e.target.value }))}
                className="field"
              />
              <textarea
                aria-label={`Answer ${i + 1}`}
                placeholder="Answer"
                rows={2}
                value={faq.a}
                onChange={(e) => setFaqs(patch(faqs, i, { a: e.target.value }))}
                className="field mt-2"
              />
            </div>
          ))}
          <div>
            <button type="button" onClick={() => setFaqs([...faqs, { q: "", a: "" }])} className={addButton}>
              Add question
            </button>
          </div>
        </div>
      </Panel>

      <Panel id="seo" title="Search engines" hint="Optional. Leave blank to use the title and summary.">
        <Field label="Page title for Google" wide>
          <input name="seo_title" defaultValue={course?.seo_title} maxLength={70} className="field" />
        </Field>
        <Field label="Description for Google" wide>
          <textarea
            name="seo_description"
            rows={2}
            defaultValue={course?.seo_description}
            maxLength={170}
            className="field"
          />
        </Field>
      </Panel>

      {/* Save bar */}
      <div className="sticky bottom-0 z-10 -mx-5 border-t border-line bg-white/95 px-5 py-4 backdrop-blur sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <label className="flex items-center gap-2 text-sm">
            <span className="font-medium">Status</span>
            <select name="status" defaultValue={course?.status ?? "draft"} className="field w-auto py-1.5">
              <option value="draft">Draft (hidden)</option>
              <option value="published">Published</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="featured" defaultChecked={course?.featured} className="accent-ink" />
            Feature on home page
          </label>
          <label className="flex items-center gap-2 text-sm">
            Order
            <input
              name="sort_order"
              type="number"
              defaultValue={course?.sort_order ?? 0}
              className="field w-20 py-1.5"
            />
          </label>
          <span className="ml-auto flex items-center gap-4">
            <span aria-live="polite" className="text-sm">
              {state.error && <span className="text-crimson">{state.error}</span>}
              {state.saved && !state.error && <span className="text-whatsapp">Saved.</span>}
            </span>
            <PendingContext value={pending}>
              <SubmitButton className="btn btn-primary">Save course</SubmitButton>
            </PendingContext>
          </span>
        </div>
      </div>
    </form>
  );
}
