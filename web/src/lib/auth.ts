import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { sessionClient } from "./supabase/clients";

export type Staff = {
  id: string;
  email: string;
  fullName: string;
  role: "admin" | "editor";
};

/**
 * The signed-in staff member, or a redirect to the login page. Every admin page
 * and every admin Server Action calls this before touching data. Database
 * access then goes through the staff member's own session, so row level
 * security applies as a second check.
 */
export const requireStaff = cache(async () => {
  // Admin pages are always rendered per request, never prerendered: the
  // session check compares token expiry against the current time.
  await connection();
  const db = await sessionClient();
  const { data } = await db.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/admin/login");

  const { data: profile } = await db
    .from("profiles")
    .select("full_name, role")
    .eq("id", claims.sub)
    .maybeSingle();
  // Signed in, but not on the staff list
  if (!profile) redirect("/admin/login?error=not-staff");

  const staff: Staff = {
    id: claims.sub,
    email: String(claims.email ?? ""),
    fullName: profile.full_name,
    role: profile.role,
  };
  return { db, staff };
});

export async function requireAdmin() {
  const session = await requireStaff();
  if (session.staff.role !== "admin") redirect("/admin");
  return session;
}
