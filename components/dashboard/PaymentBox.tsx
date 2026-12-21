"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { formatPrice, whatsappLink } from "@/lib/site";

export type Account = { method: string; label: string; lines: [string, string][] };
export type CustomerPayment = { method: string; amount: number; reference: string; status: string; note: string };

type Props = {
  invitationId: string;
  slug: string;
  price: number;
  code: string;
  payMessage: string;
  accounts: Account[];
  payments: CustomerPayment[] | null; // null: payments are not switched on yet
};

export default function PaymentBox({ invitationId, slug, price, code, payMessage, accounts, payments }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const latest = payments?.[0];
  const waiting = latest?.status === "pending";
  const rejected = latest?.status === "rejected" ? latest : null;
  if (waiting && latest) {
    return (
      <div className="step-box pay-box">
        <h2 className="panel-title">We&apos;re checking your payment</h2>
        <p className="muted">
          You sent <b>{formatPrice(latest.amount)}</b>{latest.reference ? <> (transaction ID <code>{latest.reference}</code>)</> : " and your receipt"}. We usually confirm within a
          few hours. Once confirmed, the <b>Publish</b> button unlocks here.
        </p>
        <div className="cta-row">
          <button className="btn btn-ghost" onClick={() => router.refresh()} disabled={pending}>Check again</button>
          <a className="link" href={whatsappLink(latest.reference ? `${payMessage}\n\n*Transaction ID:* ${latest.reference}` : payMessage)} target="_blank" rel="noreferrer">
            Message us on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="step-box pay-box">
      <h2 className="panel-title">Pay to publish <span className="muted small">from {formatPrice(price)}</span></h2>
      {rejected && (
        <p className="notice notice-error">
          We couldn&apos;t confirm your last payment {rejected.reference && <>(transaction ID <code>{rejected.reference}</code>)</>}. {rejected.note}
        </p>
      )}

      {payments !== null && accounts.length > 0 ? (
        <>
          <p className="muted">Choose your plan, send the amount by bank transfer, Easypaisa or JazzCash, then give us the transaction ID.</p>
          <div className="cta-row">
            <Link className="btn" href={`/buy/${slug}?inv=${invitationId}`}>
              Choose a plan &amp; pay →
            </Link>
            <a className="link small" href={whatsappLink(payMessage)} target="_blank" rel="noreferrer">Need help? WhatsApp us</a>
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
