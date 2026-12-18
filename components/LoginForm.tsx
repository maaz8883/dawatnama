"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm({ next, linkError }: { next: string; linkError: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(linkError ? "That login link has expired or was already used. Please request a new one." : "");

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    setBusy(false);
    if (error) {
      setError(
        error.status === 429
          ? "Too many attempts. Please wait a minute and try again."
          : "We couldn't send the email. Check the address and try again.",
      );
      return;
    }
    setStep("code");
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
    setBusy(false);
    if (error) {
      setError("That code is not right or has expired.");
      return;
    }
    router.replace(next);
    router.refresh();
  }

  if (step === "code") {
    return (
      <form className="form" onSubmit={verifyCode}>
        <p>
          We sent an email to <b>{email}</b>. Open it and tap the login link, or type the code from the email here.
        </p>
        <label>
          Code from the email
          <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={10} />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn btn-large" disabled={busy || code.trim().length < 6}>
          {busy ? "Checking…" : "Log in"}
        </button>
        <button type="button" className="link" onClick={() => setStep("email")}>
          Use a different email
        </button>
      </form>
    );
  }

  return (
    <form className="form" onSubmit={sendLink}>
      <label>
        Email address
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </label>
      {error && <p className="error">{error}</p>}
      <button className="btn btn-large" disabled={busy}>
        {busy ? "Sending…" : "Email me a login link"}
      </button>
    </form>
  );
}
