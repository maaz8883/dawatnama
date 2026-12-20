"use client";

import { IconCheck, IconX } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { approvePayment, rejectPayment } from "@/app/(admin)/admin/actions";

/** Approve / Reject for one pending payment. */
export default function PaymentButtons({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const run = (fn: () => Promise<{ ok: true } | { ok: false; error: string }>) =>
    start(async () => {
      const res = await fn();
      setError(res.ok ? "" : res.error);
      router.refresh();
    });
  return (
    <div className="btn-list flex-nowrap justify-content-end">
      <button className="btn btn-success btn-sm" disabled={pending} onClick={() => run(() => approvePayment(id))}>
        <IconCheck size={16} className="me-1" /> Approve
      </button>
      <button
        className="btn btn-outline-danger btn-sm"
        disabled={pending}
        onClick={() => {
          const reason = prompt("Why are you rejecting it? The customer will see this.", "We couldn't find this payment. Please check the transaction ID.");
          if (reason !== null) run(() => rejectPayment(id, reason));
        }}
      >
        <IconX size={16} className="me-1" /> Reject
      </button>
      {error && <div className="text-danger small w-100 text-end">{error}</div>}
    </div>
  );
}
