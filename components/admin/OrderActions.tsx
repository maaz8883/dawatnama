"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { markPaid, markUnpaid, setPublished } from "@/app/(site)/admin/actions";

export default function OrderActions({ id, paid, live, link }: { id: string; paid: boolean; live: boolean; link: string | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [method, setMethod] = useState("cash");
  const [ref, setRef] = useState("");
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const run = (fn: () => Promise<{ ok: true } | { ok: false; error: string }>, ok: string) =>
    start(async () => {
      const res = await fn();
      setMsg(res.ok ? { kind: "ok", text: ok } : { kind: "error", text: res.error });
      router.refresh();
    });

  return (
    <div className="step-box admin-actions">
      {!paid ? (
        <>
          <h2 className="panel-title">Mark as paid</h2>
          <p className="muted small">For a payment you received another way, such as cash or a transfer sent on WhatsApp.</p>
          <div className="admin-filters">
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="cash">Cash</option>
              <option value="bank">Bank transfer</option>
              <option value="easypaisa">Easypaisa</option>
              <option value="jazzcash">JazzCash</option>
              <option value="other">Other</option>
            </select>
            <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Transaction ID or note (optional)" maxLength={100} />
            <button className="btn btn-small" disabled={pending} onClick={() => run(() => markPaid(id, method, ref), "Marked as paid. The customer can publish now.")}>
              Mark as paid
            </button>
          </div>
        </>
      ) : (
        <div className="cta-row">
          {!live && (
            <>
              <button className="btn btn-small" disabled={pending} onClick={() => run(() => setPublished(id, true), "The invitation is live.")}>
                Publish for the customer
              </button>
              <button
                className="btn btn-small btn-ghost"
                disabled={pending}
                onClick={() => confirm("Mark this order as unpaid again?") && run(() => markUnpaid(id), "Marked as unpaid.")}
              >
                Mark as unpaid
              </button>
            </>
          )}
          {live && (
            <>
              {link && <a className="btn btn-small btn-ghost" href={link} target="_blank" rel="noreferrer">Open invitation</a>}
              <button
                className="btn btn-small btn-ghost"
                disabled={pending}
                onClick={() => confirm("Take this invitation offline? Guest links will stop working until it is published again.") && run(() => setPublished(id, false), "The invitation is offline.")}
              >
                Take offline
              </button>
            </>
          )}
        </div>
      )}
      {msg && <p className={`notice ${msg.kind === "error" ? "notice-error" : ""}`}>{msg.text}</p>}
    </div>
  );
}
