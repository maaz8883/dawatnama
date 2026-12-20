import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/AuthForms";
import AuthPage from "@/components/admin/AuthPage";
import { adminCount, getAdmin, safeNext } from "@/lib/admin";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getAdmin()) redirect(safeNext(next));
  const count = await adminCount();
  return (
    <AuthPage title="Welcome back" subtitle="Sign in with your admin username and password." foot={<a href="/" className="text-secondary">← Back to the website</a>}>
      {count === null && (
        <div className="alert alert-warning">The admin tables are missing. Run <code>db/migrations/005_admins.sql</code> on the database first.</div>
      )}
      {count === 0 && (
        <div className="alert alert-info">
          No admin account yet. <Link href="/admin/setup">Create the first admin</Link>.
        </div>
      )}
      <LoginForm next={safeNext(next)} />
    </AuthPage>
  );
}
