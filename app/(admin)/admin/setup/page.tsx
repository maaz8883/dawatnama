import type { Metadata } from "next";
import Link from "next/link";
import { SetupForm } from "@/components/admin/AuthForms";
import AuthPage from "@/components/admin/AuthPage";
import { adminCount, MIN_PASSWORD } from "@/lib/admin";

export const metadata: Metadata = { title: "Create the first admin" };
export const dynamic = "force-dynamic";

/** One-time page: creates the first admin. Closes for good once any admin exists. */
export default async function AdminSetupPage() {
  const count = await adminCount();
  const keySet = (process.env.ADMIN_SETUP_KEY ?? "").length >= 12;
  return (
    <AuthPage title="Create the first admin" foot={<Link href="/admin/login" className="text-secondary">Already have an account? Sign in</Link>}>
      {count === null ? (
        <div className="alert alert-warning mb-0">The admin tables are missing. Run <code>db/migrations/005_admins.sql</code> on the database first.</div>
      ) : count > 0 ? (
        <div className="alert alert-info mb-0">An admin account already exists. <Link href="/admin/login">Sign in</Link>, and add more admins from the panel.</div>
      ) : !keySet ? (
        <div className="alert alert-warning mb-0">
          Setup is switched off. In the hosting settings (Vercel → Environment Variables) add <code>ADMIN_SETUP_KEY</code> with a long random text of at least 12 characters, redeploy, then open this page again.
        </div>
      ) : (
        <SetupForm min={MIN_PASSWORD} />
      )}
    </AuthPage>
  );
}
