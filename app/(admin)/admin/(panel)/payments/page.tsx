import type { Metadata } from "next";
import Link from "next/link";
import AdminPage, { MissingTable } from "@/components/admin/AdminPage";
import PaymentButtons from "@/components/admin/PaymentButtons";
import { requireAdmin } from "@/lib/admin";
import { loadPayments, orderTitle } from "@/lib/admin-data";
import { PAY_BADGE, when } from "@/lib/admin-format";
import { METHODS } from "@/lib/payments";
import { formatPrice } from "@/lib/site";

export const metadata: Metadata = { title: "Payments" };

const TABS = [
  ["pending", "Waiting"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
  ["all", "All"],
] as const;

export default async function AdminPayments({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  await requireAdmin("/admin/payments");
  const { s = "pending" } = await searchParams;
  const status = (TABS.find(([k]) => k === s)?.[0] ?? "pending") as (typeof TABS)[number][0];
  const rows = await loadPayments(status, 300);

  return (
    <AdminPage pretitle="Payments" title="Customer payments">
      {rows === null ? (
        <MissingTable file="db/migrations/003_payments.sql" what="Payments" />
      ) : (
        <div className="card">
          <div className="card-header">
            <ul className="nav nav-pills">
              {TABS.map(([k, label]) => (
                <li className="nav-item" key={k}>
                  <Link className={`nav-link${status === k ? " active" : ""}`} href={k === "pending" ? "/admin/payments" : `/admin/payments?s=${k}`}>{label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="table-responsive">
            <table className="table card-table table-vcenter">
              <thead>
                <tr><th>Order</th><th>Amount</th><th>Method</th><th>Transaction ID</th><th>Status</th><th>Sent</th><th /></tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const [cls, label] = PAY_BADGE[p.status] ?? ["bg-secondary-lt", p.status];
                  return (
                    <tr key={p.id}>
                      <td>
                        <Link href={`/admin/orders/${p.inv_id}`}>{orderTitle(p)}</Link>
                        <div className="text-secondary small text-break-all">{p.email}</div>
                      </td>
                      <td className="fw-bold">{formatPrice(p.amount)}</td>
                      <td>{METHODS[p.method] ?? p.method}{p.payer_name && <div className="text-secondary small">from {p.payer_name}</div>}</td>
                      <td>{p.reference ? <code>{p.reference}</code> : "—"}</td>
                      <td>
                        <span className={`badge ${cls}`}>{label}</span>
                        {p.decided_at && <div className="text-secondary small">{when(p.decided_at)}{p.decided_by && ` · ${p.decided_by}`}</div>}
                        {p.note && <div className="small text-secondary">{p.note}</div>}
                      </td>
                      <td className="text-secondary">{when(p.created_at)}</td>
                      <td>{p.status === "pending" && <PaymentButtons id={p.id} />}</td>
                    </tr>
                  );
                })}
                {rows.length === 0 && (
                  <tr><td colSpan={7} className="text-secondary py-4 text-center">{status === "pending" ? "Nothing waiting. New payments from customers appear here." : "No payments here yet."}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminPage>
  );
}
