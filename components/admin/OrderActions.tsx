"use client";

import { IconCash, IconExternalLink, IconWorld } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { markPaid, markUnpaid, setPublished } from "@/app/(admin)/admin/actions";

export default function OrderActions({ id, paid, live, link }: { id: string; paid: boolean; live: boolean; link: string | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [method, setMethod] = useState("cash");
  const [ref, setRef] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const run = (fn: () => Promise<{ ok: true } | { ok: false; error: string }>, ok: string) =>
    start(async () => {
      const res = await fn();
      setMsg(res.ok ? { ok: true, text: ok } : { ok: false, text: res.error });
      router.refresh();
    });

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Actions</h3>
      </div>
      <div className="card-body">
        {!paid ? (
          <>
            <p className="text-secondary mb-2">Mark as paid when you received the money another way, such as cash or a transfer sent on WhatsApp.</p>
            <div className="row g-2">
              <div className="col-sm-4">
                <select className="form-select" value={method} onChange={(e) => setMethod(e.target.value)} aria-label="Payment method">
                  <option value="cash">Cash</option>
                  <option value="bank">Bank transfer</option>
                  <option value="easypaisa">Easypaisa</option>
                  <option value="jazzcash">JazzCash</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="col-sm-5">
                <input className="form-control" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Transaction ID or note (optional)" maxLength={100} />
              </div>
              <div className="col-sm-3">
                <button className="btn btn-primary w-100" disabled={pending} onClick={() => run(() => markPaid(id, method, ref), "Marked as paid. The customer can publish now.")}>
                  <IconCash size={16} className="me-1" /> Mark as paid
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="btn-list">
            {!live ? (
              <>
                <button className="btn btn-success" disabled={pending} onClick={() => run(() => setPublished(id, true), "The invitation is live.")}>
                  <IconWorld size={16} className="me-1" /> Publish for the customer
                </button>
                <button className="btn btn-outline-secondary" disabled={pending} onClick={() => confirm("Mark this order as unpaid again?") && run(() => markUnpaid(id), "Marked as unpaid.")}>
                  Mark as unpaid
                </button>
              </>
            ) : (
              <>
                {link && (
                  <a className="btn btn-outline-primary" href={link} target="_blank" rel="noreferrer">
                    <IconExternalLink size={16} className="me-1" /> Open guest link
                  </a>
                )}
                <button
                  className="btn btn-outline-danger"
                  disabled={pending}
                  onClick={() => confirm("Take this invitation offline? Guest links stop working until it is published again.") && run(() => setPublished(id, false), "The invitation is offline.")}
                >
                  Take offline
                </button>
              </>
            )}
          </div>
        )}
        {msg && <div className={`alert ${msg.ok ? "alert-success" : "alert-danger"} mt-3 mb-0`}>{msg.text}</div>}
      </div>
    </div>
  );
}
