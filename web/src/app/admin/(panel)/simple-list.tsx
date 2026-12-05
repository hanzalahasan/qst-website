import { deleteRow, saveRow } from "../actions";
import { ActionForm, ConfirmSubmit, SubmitButton } from "../ui";

export type FieldDef = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "number" | "checkbox" | "select" | "url";
  options?: { value: string; label: string }[];
  hint?: string;
  required?: boolean;
  wide?: boolean;
};

type Row = { id: string } & Record<string, unknown>;

function Fields({ fields, row }: { fields: FieldDef[]; row?: Row }) {
  return fields.map((f) => {
    const value = row?.[f.name];
    if (f.type === "checkbox") {
      return (
        <label key={f.name} className="flex items-center gap-2 self-end pb-2.5 text-sm">
          <input
            type="checkbox"
            name={f.name}
            defaultChecked={row ? Boolean(value) : true}
            className="accent-ink"
          />
          {f.label}
        </label>
      );
    }
    return (
      <label key={f.name} className={`block ${f.wide ? "sm:col-span-2" : ""}`}>
        <span className="label">{f.label}</span>
        {f.type === "textarea" ? (
          <textarea
            name={f.name}
            rows={3}
            required={f.required}
            defaultValue={String(value ?? "")}
            className="field"
          />
        ) : f.type === "select" ? (
          <select name={f.name} defaultValue={String(value ?? "")} className="field">
            {f.options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            name={f.name}
            type={f.type ?? "text"}
            required={f.required}
            defaultValue={String(value ?? (f.type === "number" ? 0 : ""))}
            className="field"
          />
        )}
        {f.hint && <span className="mt-1 block text-xs text-ink-soft">{f.hint}</span>}
      </label>
    );
  });
}

function ImageField({ label, current }: { label: string; current?: string }) {
  return (
    <div>
      <span className="label">{label}</span>
      <input type="file" name="image" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm" />
      {current && (
        <p className="mt-2 flex items-center gap-4 text-xs">
          {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
          <img src={current} alt="" className="h-10 w-auto rounded border border-line" />
          <label className="flex items-center gap-1.5 text-ink-soft">
            <input type="checkbox" name="remove_image" /> Remove
          </label>
        </p>
      )}
    </div>
  );
}

/** List-and-edit screen shared by categories, trainers, testimonials and accreditations. */
export function SimpleList({
  table,
  title,
  intro,
  singular,
  rows,
  fields,
  image,
  summary,
}: {
  table: string;
  title: string;
  intro: string;
  singular: string;
  rows: Row[];
  fields: FieldDef[];
  image?: { label: string; column: string };
  summary: (row: Row) => { title: string; detail?: string };
}) {
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
      <p className="mt-2 text-sm text-ink-soft">{intro}</p>

      <ul className="card mt-6 divide-y divide-line">
        {rows.length === 0 && (
          <li className="px-5 py-6 text-sm text-ink-soft">Nothing here yet. Add the first one below.</li>
        )}
        {rows.map((row) => {
          const s = summary(row);
          return (
            <li key={row.id} className="px-5 py-3">
              <details>
                <summary className="flex items-center gap-4 text-sm">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{s.title}</span>
                    {s.detail && <span className="block truncate text-xs text-ink-soft">{s.detail}</span>}
                  </span>
                  <span className="text-xs font-medium text-crimson">Edit</span>
                </summary>
                <ActionForm action={saveRow} className="mt-4 grid gap-4 sm:grid-cols-2">
                  <input type="hidden" name="_table" value={table} />
                  <input type="hidden" name="id" value={row.id} />
                  <Fields fields={fields} row={row} />
                  {image && <ImageField label={image.label} current={String(row[image.column] ?? "")} />}
                  <div className="sm:col-span-2">
                    <SubmitButton>Save</SubmitButton>
                  </div>
                </ActionForm>
                <ActionForm action={deleteRow}>
                  <input type="hidden" name="_table" value={table} />
                  <input type="hidden" name="id" value={row.id} />
                  <ConfirmSubmit label={`Delete ${singular}`} />
                </ActionForm>
              </details>
            </li>
          );
        })}
      </ul>

      <section className="card mt-6 p-6">
        <h2 className="text-lg font-semibold">Add {singular}</h2>
        <ActionForm action={saveRow} resetOnSave className="mt-4 grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="_table" value={table} />
          <Fields fields={fields} />
          {image && <ImageField label={image.label} />}
          <div className="sm:col-span-2">
            <SubmitButton>Add {singular}</SubmitButton>
          </div>
        </ActionForm>
      </section>
    </div>
  );
}
