import "server-only";
import { notFound, redirect } from "next/navigation";
import { getUser, normaliseEmail } from "@/lib/auth";

/** Admins are listed in the ADMIN_EMAILS environment variable, separated by commas. */
function adminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => normaliseEmail(e))
    .filter((e): e is string => Boolean(e));
}

export async function getAdmin() {
  const user = await getUser();
  if (!user) return null;
  const email = normaliseEmail(user.email);
  return email && adminEmails().includes(email) ? user : null;
}

/** For admin pages: logged-out visitors go to login; everyone else who isn't an admin sees "not found". */
export async function requireAdmin(next = "/admin") {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  const admin = await getAdmin();
  if (!admin) notFound();
  return admin;
}
