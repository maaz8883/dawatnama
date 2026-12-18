import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { safeNext } from "@/lib/safe-next";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const target = safeNext(next);
  const supabase = await createClient();
  if (supabase) {
    const { data } = await supabase.auth.getClaims();
    if (data?.claims?.sub) redirect(target);
  }
  return (
    <section className="section">
      <div className="container auth-box">
        <h1>Your invitations</h1>
        <p className="muted">Log in or create a free account with your email. No password needed.</p>
        {!supabase ? (
          <p className="notice">Accounts are being set up. Please order on WhatsApp for now.</p>
        ) : (
          <LoginForm next={target} linkError={error === "link"} />
        )}
      </div>
    </section>
  );
}
