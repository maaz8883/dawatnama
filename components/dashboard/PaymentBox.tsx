"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { submitPayment } from "@/app/(site)/dashboard/payment-actions";
import { formatPrice, whatsappLink } from "@/lib/site";

export type Account = { method: string; label: string; lines: [string, string][] };
export type CustomerPayment = { method: string; amount: number; reference: string; status: string; note: string };

type Props = {
  invitationId: string;
  price: number;
  code: string;
  payMessage: string;
  accounts: Account[];
  payments: CustomerPayment[] | null; // null: payments are not switched on yet
};

export default function PaymentBox({ invitationId, price, code, payMessage, accounts, payments }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [method, setMethod] = useState(accounts[0]?.method ?? "");
  const [ref, setRef] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const latest = payments?.[0];
  const waiting = latest?.status === "pending";
  const rejected = latest?.status === "rejected" ? latest : null;
  const account = accounts.find((a) => a.method === method);

  const copy = async (v: string) => {
    try {
      await navigator.clipboard.writeText(v);
      setCopied(v);
      setTimeout(() => setCopied(""), 1500);
    } catch {}
  };

  const send = () =>
    start(async () => {
      setError("");
      const res = await submitPayment(invitationId, method, ref, name);
      if (res.ok) router.refresh();
      else setError(res.error);
    });

  if (waiting && latest) {
    return (
      <div className="step-box pay-box">
        <h2 className="panel-title">We&apos;re checking your payment</h2>
        <p className="muted">
          You sent <b>{formatPrice(latest.amount)}</b> (transaction ID <code>{latest.reference}</code>). We usually confirm within a
          few hours. Once confirmed, the <b>Publish</b> button unlocks here.
        </p>
        <div className="cta-row">
          <button className="btn btn-ghost" onClick={() => router.refresh()} disabled={pending}>Check again</button>
          <a className="link" href={whatsappLink(`${payMessage}\n\n*Transaction ID:* ${latest.reference}`)} target="_blank" rel="noreferrer">
            Message us on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="step-box pay-box">
      <h2 className="panel-title">Pay {formatPrice(price)} to publish</h2>
      {rejected && (
        <p className="notice notice-error">
          We couldn&apos;t confirm your last payment (transaction ID <code>{rejected.reference}</code>). {rejected.note}
        </p>
      )}

      {payments !== null && accounts.length > 0 ? (
        <>
          <p className="muted">Send the amount to one of these accounts, then tell us the transaction ID from your receipt.</p>
          <div className="pay-methods" role="tablist">
            {accounts.map((a) => (
              <button key={a.method} role="tab" aria-selected={method === a.method} className={`chip ${method === a.method ? "active" : ""}`} onClick={() => setMethod(a.method)}>
                {a.label}
              </button>
            ))}
          </div>
          {account && (
            <dl className="pay-account">
              {account.lines.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>
                    {v}
                    {k !== "Bank" && k !== "Name" && k !== "Account title" && (
                      <button className="link small" onClick={() => copy(v)}>{copied === v ? "Copied ✓" : "Copy"}</button>
                    )}
                  </dd>
                </div>
              ))}
              <div>
                <dt>Amount</dt>
                <dd><b>{formatPrice(price)}</b></dd>
              </div>
            </dl>
          )}
          <div className="form pay-form">
            <div className="row">
              <label>
                Transaction ID (TID)
                <input value={ref} onChange={(e) => setRef(e.target.value)} maxLength={100} placeholder="e.g. 12345678901" />
              </label>
              <label>
                Paid from (name)
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Account holder's name" />
              </label>
            </div>
            {error && <p className="error">{error}</p>}
            <div className="cta-row">
              <button className="btn" onClick={send} disabled={pending || !ref.trim()}>
                {pending ? "Sending…" : "I've paid, check my payment"}
              </button>
              <a className="link small" href={whatsappLink(payMessage)} target="_blank" rel="noreferrer">Need help? WhatsApp us</a>
            </div>
          </div>
        </>
      ) : (
        <>
          <p className="muted">
            Send us a message on WhatsApp and we&apos;ll reply with bank transfer, Easypaisa or JazzCash details. Once we confirm your
            payment, the <b>Publish</b> button below unlocks.
          </p>
          <div className="cta-row">
            <a className="btn" href={whatsappLink(payMessage)} target="_blank" rel="noreferrer">Pay via WhatsApp</a>
            <button className="btn btn-ghost" onClick={() => router.refresh()} disabled={pending}>I&apos;ve paid, check again</button>
          </div>
        </>
      )}
      <p className="muted small">Your invitation ID: <b>{code}</b></p>
    </div>
  );
}
