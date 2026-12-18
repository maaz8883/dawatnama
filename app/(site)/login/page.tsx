import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { getUser } from "@/lib/auth";
import { dbConfigured } from "@/lib/db";
import { safeNext } from "@/lib/safe-next";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const target = safeNext(next);
  if (await getUser()) redirect(target);
  return (
    <section className="section">
      <div className="container auth-box">
        <h1>Your invitations</h1>
        <p className="muted">Log in or create a free account with your email. No password needed.</p>
        {dbConfigured ? (
          <LoginForm next={target} />
        ) : (
          <p className="notice">Accounts are being set up. Please order on WhatsApp for now.</p>
        )}
      </div>
    </section>
  );
}
