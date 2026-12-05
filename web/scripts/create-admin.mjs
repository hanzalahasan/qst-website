// Creates the first admin account for the QST admin panel.
//
//   node --env-file=.env.local scripts/create-admin.mjs you@example.com "Full Name"
//
// The password is read from the ADMIN_PASSWORD environment variable, or
// generated and printed once if that is not set.
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const [email, fullName = ""] = process.argv.slice(2);
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;

if (!email || !url || !secret) {
  console.error('Usage: node --env-file=.env.local scripts/create-admin.mjs <email> ["Full Name"]');
  process.exit(1);
}

const generated = !process.env.ADMIN_PASSWORD;
const password = process.env.ADMIN_PASSWORD ?? randomBytes(12).toString("base64url");

const db = createClient(url, secret, { auth: { persistSession: false } });
const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
if (error) {
  console.error(`Could not create the account: ${error.message}`);
  process.exit(1);
}
const { error: profileError } = await db
  .from("profiles")
  .insert({ id: data.user.id, full_name: fullName, role: "admin" });
if (profileError) {
  await db.auth.admin.deleteUser(data.user.id);
  console.error(`Could not create the staff profile: ${profileError.message}`);
  process.exit(1);
}

console.log(`Admin account created for ${email}.`);
if (generated) console.log(`Password (shown once, change it after signing in): ${password}`);
