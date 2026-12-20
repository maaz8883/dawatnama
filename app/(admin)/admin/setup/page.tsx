import type { Metadata } from "next";
import Link from "next/link";
import { SetupForm } from "@/components/admin/AuthForms";
import AuthPage from "@/components/admin/AuthPage";
import { adminCount, MIN_PASSWORD, setupKeys } from "@/lib/admin";

export const metadata: Metadata = { title: "Create the first admin" };
export const dynamic = "force-dynamic";

/** One-time page: creates the first admin. Closes for good once any admin exists. */
export default async function AdminSetupPage() {
  const count = await adminCount();
  const keySet = count === 0 && (await setupKeys()).length > 0;
  return (
    <AuthPage title="Create the first admin" subtitle="Use the setup key once. After this, the setup page closes for good." foot={<Link href="/admin/login" className="text-secondary">Already have an account? Sign in</Link>}>
      {count === null ? (
        <div className="alert alert-warning mb-0">The admin tables are missing. Run <code>db/migrations/005_admins.sql</code> on the database first.</div>
      ) : count > 0 ? (
        <div className="alert alert-info mb-0">An admin account already exists. <Link href="/admin/login">Sign in</Link>, and add more admins from the panel.</div>
      ) : !keySet ? (
        <div className="alert alert-warning mb-0">
          <div className="alert-title">Setup is switched off</div>
          <p className="mb-2">Add a one-time setup key (any long text you choose, at least 12 characters) in one of these ways, then reload this page:</p>
          <ol className="mb-2 ps-3">
            <li className="mb-1">
              In the database SQL editor (TiDB or phpMyAdmin) run:
              <pre className="mt-1 mb-0 p-2 small">{`USE dawatnama;\nINSERT INTO settings (k, v) VALUES ('admin_setup_key', 'your-long-secret-text');`}</pre>
            </li>
            <li>Or add <code>ADMIN_SETUP_KEY</code> in the hosting settings and redeploy.</li>
          </ol>
          <small>The database key is removed automatically once the first admin is created.</small>
        </div>
      ) : (
        <SetupForm min={MIN_PASSWORD} />
      )}
    </AuthPage>
  );
}
