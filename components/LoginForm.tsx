"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { checkCode, sendCode } from "@/app/(site)/login/actions";

export default function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submitEmail(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await sendCode(email);
    setBusy(false);
    if (res.ok) setStep("code");
    else setError(res.error);
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await checkCode(email, code);
    if (res.ok) {
      router.replace(next);
      router.refresh();
      return;
    }
    setBusy(false);
    setError(res.error);
  }

  if (step === "code") {
    return (
      <form className="form" onSubmit={submitCode}>
        <p>
          We sent a 6-digit code to <b>{email}</b>. It can take a minute to arrive; check your spam folder too.
        </p>
        <label>
          Code from the email
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={7}
            autoFocus
            className="code-input"
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn btn-large" disabled={busy || code.replace(/\D/g, "").length !== 6}>
          {busy ? "Checking…" : "Log in"}
        </button>
        <button type="button" className="link" onClick={() => { setStep("email"); setCode(""); setError(""); }}>
          Use a different email or send a new code
        </button>
      </form>
    );
  }

  return (
    <form className="form" onSubmit={submitEmail}>
      <label>
        Email address
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </label>
      {error && <p className="error">{error}</p>}
      <button className="btn btn-large" disabled={busy}>
        {busy ? "Sending…" : "Email me a login code"}
      </button>
    </form>
  );
}
