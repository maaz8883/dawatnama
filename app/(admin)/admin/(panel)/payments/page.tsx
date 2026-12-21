import { IconCash, IconCircleCheck, IconClock, IconCreditCard, IconX } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import AdminPage, { Empty, MissingTable, StatStrip, Tabs } from "@/components/admin/AdminPage";
import Avatar from "@/components/admin/Avatar";
import PaymentButtons from "@/components/admin/PaymentButtons";
import { requireAdmin } from "@/lib/admin";
import { loadPayments, orderTitle, planLabel } from "@/lib/admin-data";
import { PAY_BADGE, when } from "@/lib/admin-format";
import { query } from "@/lib/db";
import { isMissingPayments, METHODS } from "@/lib/payments";
import ReceiptLinks from "@/components/admin/ReceiptLinks";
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

  let sums = { pending: 0, pendingAmt: 0, approved: 0, monthAmt: 0, rejected: 0, all: 0 };
  try {
    const [r] = await query<{ pending: number; pending_amt: number; approved: number; month_amt: number; rejected: number; all_n: number }>(
      `SELECT COALESCE(SUM(status = 'pending'), 0) AS pending, COALESCE(SUM(CASE WHEN status = 'pending' THEN amount END), 0) AS pending_amt,
              COALESCE(SUM(status = 'approved'), 0) AS approved,
              COALESCE(SUM(CASE WHEN status = 'approved' AND DATE_FORMAT(decided_at + INTERVAL 5 HOUR, '%Y-%m') = DATE_FORMAT(UTC_TIMESTAMP() + INTERVAL 5 HOUR, '%Y-%m') THEN amount END), 0) AS month_amt,
              COALESCE(SUM(status = 'rejected'), 0) AS rejected, COUNT(*) AS all_n
       FROM payments`,
    );
    sums = { pending: Number(r.pending), pendingAmt: Number(r.pending_amt), approved: Number(r.approved), monthAmt: Number(r.month_amt), rejected: Number(r.rejected), all: Number(r.all_n) };
  } catch (err) {
    if (!isMissingPayments(err)) throw err;
  }
  const count: Record<string, number> = { pending: sums.pending, approved: sums.approved, rejected: sums.rejected, all: sums.all };

  return (
    <AdminPage pretitle="Sales" title="Payments" icon={<IconCreditCard size={24} />} description="Transfers customers sent for checking, and what you approved or rejected.">
      {rows === null ? (
        <MissingTable file="db/migrations/003_payments.sql" what="Payments" />
      ) : (
        <>
          <StatStrip
            items={[
              { label: "Waiting for you", value: sums.pending, sub: sums.pending ? formatPrice(sums.pendingAmt) : "All caught up", icon: <IconClock size={20} />, tone: "orange" },
              { label: "Approved this month", value: formatPrice(sums.monthAmt), icon: <IconCash size={20} />, tone: "teal" },
              { label: "Approved in total", value: sums.approved, icon: <IconCircleCheck size={20} />, tone: "green" },
              { label: "Rejected", value: sums.rejected, icon: <IconX size={20} />, tone: "red" },
            ]}
          />
          <div className="card">
            <div className="card-header admin-card-toolbar">
              <Tabs items={TABS.map(([k, label]) => ({ label, href: k === "pending" ? "/admin/payments" : `/admin/payments?s=${k}`, count: count[k], active: status === k }))} />
            </div>
            <div className="table-responsive">
              <table className="table card-table table-vcenter admin-table">
                <thead>
                  <tr><th>Customer &amp; order</th><th className="text-end">Amount</th><th>Method</th><th>Transaction ID</th><th>Status</th><th>Sent</th><th /></tr>
                </thead>
                <tbody>
                  {rows.map((p) => {
                    const [cls, label] = PAY_BADGE[p.status] ?? ["bg-secondary-lt", p.status];
                    return (
                      <tr key={p.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <Avatar name={p.email} />
                            <div className="overflow-hidden">
                              <Link href={`/admin/orders/${p.inv_id}`} className="fw-semibold">{orderTitle(p)}</Link>
                              <div className="text-secondary small text-truncate">{p.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="text-end text-nowrap">
                          <div className="fw-bold">{formatPrice(p.amount)}</div>
                          {planLabel(p) && <div className="text-secondary small">{planLabel(p)}</div>}
                        </td>
                        <td>
                          <span className={`method-chip m-${p.method}`}>{METHODS[p.method] ?? p.method}</span>
                          {p.payer_name && <div className="text-secondary small mt-1">from {p.payer_name}</div>}
                        </td>
                        <td>
                          {p.reference ? <code>{p.reference}</code> : <span className="text-secondary">—</span>}
                          <ReceiptLinks id={p.id} phone={p.phone} hasReceipt={p.has_receipt} />
                        </td>
                        <td>
                          <span className={`badge badge-dot-status ${cls}`}>{label}</span>
                          {p.decided_at && <div className="text-secondary small mt-1">{when(p.decided_at)}{p.decided_by && ` · ${p.decided_by}`}</div>}
                          {p.note && <div className="small text-secondary">{p.note}</div>}
                        </td>
                        <td className="text-secondary text-nowrap">{when(p.created_at)}</td>
                        <td>{p.status === "pending" && <PaymentButtons id={p.id} />}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {rows.length === 0 && (
                <Empty
                  icon={status === "pending" ? <IconCircleCheck size={26} /> : <IconCreditCard size={26} />}
                  title={status === "pending" ? "All caught up" : "Nothing here yet"}
                  text={status === "pending" ? "New payments from customers appear here." : undefined}
                />
              )}
            </div>
          </div>
        </>
      )}
    </AdminPage>
  );
}
