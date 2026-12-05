import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { serviceClient } from "@/lib/supabase/clients";
import { createStaff, removeStaff } from "../../actions";
import { ActionForm, ConfirmSubmit, SubmitButton } from "../../ui";

export const metadata: Metadata = { title: "Staff accounts" };

export default async function UsersAdmin() {
  const { db, staff } = await requireAdmin();
  const [profiles, users] = await Promise.all([
    db.from("profiles").select("*").order("created_at"),
    serviceClient().auth.admin.listUsers({ perPage: 200 }),
  ]);
  const emailById = new Map((users.data?.users ?? []).map((u) => [u.id, u.email ?? ""]));

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold sm:text-3xl">Staff accounts</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Editors can manage courses and enquiries. Admins can also manage staff accounts and delete
        enquiries.
      </p>

      <ul className="card mt-6 divide-y divide-line">
        {(profiles.data ?? []).map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-4 text-sm">
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{p.full_name || emailById.get(p.id)}</span>
              <span className="block text-xs text-ink-soft">{emailById.get(p.id)}</span>
            </span>
            <span className="text-xs text-ink-soft capitalize">{p.role}</span>
            {p.id === staff.id ? (
              <span className="text-xs text-ink-soft">You</span>
            ) : (
              <ActionForm action={removeStaff}>
                <input type="hidden" name="id" value={p.id} />
                <ConfirmSubmit label="Remove" />
              </ActionForm>
            )}
          </li>
        ))}
      </ul>

      <section className="card mt-6 p-6">
        <h2 className="text-lg font-semibold">Add a staff member</h2>
        <ActionForm action={createStaff} resetOnSave className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">Full name</span>
            <input name="full_name" required className="field" />
          </label>
          <label className="block">
            <span className="label">Email</span>
            <input name="email" type="email" required autoComplete="off" className="field" />
          </label>
          <label className="block">
            <span className="label">Temporary password</span>
            <input name="password" type="text" required minLength={10} autoComplete="off" className="field" />
            <span className="mt-1 block text-xs text-ink-soft">
              At least 10 characters. Share it with them privately.
            </span>
          </label>
          <label className="block">
            <span className="label">Role</span>
            <select name="role" defaultValue="editor" className="field">
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <div className="sm:col-span-2">
            <SubmitButton>Create account</SubmitButton>
          </div>
        </ActionForm>
      </section>
    </div>
  );
}
