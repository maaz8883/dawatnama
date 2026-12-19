"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { approvePayment, rejectPayment } from "@/app/(site)/admin/actions";

type Props = {
  id: string;
  title: string;
  orderHref: string;
  code: string;
  email: string;
  method: string;
  amount: string;
  reference: string;
  payer: string;
  when: string;
};

export default function PaymentReview(p: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const run = (fn: () => Promise<{ ok: true } | { ok: false; error: string }>) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) setError(res.error);
      router.refresh();
    });
  return (
    <li className="admin-pay">
      <div className="admin-pay-main">
        <Link href={p.orderHref} className="link"><b>{p.title}</b></Link>
        <span className="muted small">{p.code} · {p.email}</span>
        <span className="admin-pay-facts">
          <span><b>{p.amount}</b> by {p.method}</span>
          <span>TID <code>{p.reference}</code></span>
          {p.payer && <span>From {p.payer}</span>}
          <span className="muted">{p.when}</span>
        </span>
        {error && <span className="danger">{error}</span>}
      </div>
      <div className="cta-row">
        <button className="btn btn-small" disabled={pending} onClick={() => run(() => approvePayment(p.id))}>
          Approve
        </button>
        <button
          className="btn btn-small btn-ghost"
          disabled={pending}
          onClick={() => {
            const reason = prompt("Why are you rejecting it? The customer will see this.", "We couldn't find this payment. Please check the transaction ID.");
            if (reason !== null) run(() => rejectPayment(p.id, reason));
          }}
        >
          Reject
        </button>
      </div>
    </li>
  );
}
