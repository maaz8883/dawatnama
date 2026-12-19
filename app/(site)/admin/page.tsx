import type { Metadata } from "next";
import Link from "next/link";
import PaymentReview from "@/components/admin/PaymentReview";
import { requireAdmin } from "@/lib/admin";
import { query } from "@/lib/db";
import { getDesign } from "@/lib/designs";
import { coupleTitle, parseInviteData } from "@/lib/invite";
import { isMissingPayments, METHODS } from "@/lib/payments";
import { formatPrice } from "@/lib/site";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

type Search = { searchParams: Promise<{ q?: string; f?: string }> };

const FILTERS = [
  ["all", "All"],
  ["pending", "Payment to check"],
  ["unpaid", "Unpaid"],
  ["paid", "Paid, not live"],
  ["live", "Live"],
] as const;

function when(d: Date | string) {
  return new Date(typeof d === "string" ? d.replace(" ", "T") + "Z" : d).toLocaleString("en-PK", {
    timeZone: "Asia/Karachi",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function AdminHome({ searchParams }: Search) {
  await requireAdmin("/admin");
  const { q = "", f = "all" } = await searchParams;
  const filter = FILTERS.some(([k]) => k === f) ? f : "all";

  const [stats] = await query<{ total: number; paid: number; live: number; today: number }>(
    `SELECT COUNT(*) AS total, COALESCE(SUM(paid), 0) AS paid, COALESCE(SUM(status = 'published'), 0) AS live,
            COALESCE(SUM(created_at >= UTC_DATE()), 0) AS today FROM invitations`,
  );

  let paymentsReady = true;
  let revenue = { all: 0, month: 0 };
  let pending: { id: string; method: string; amount: number; reference: string; payer_name: string; created_at: Date; inv_id: string; code: string; design_slug: string; data: string; email: string }[] = [];
  try {
    const [r] = await query<{ all_time: number; month: number }>(
      `SELECT COALESCE(SUM(amount), 0) AS all_time,
              COALESCE(SUM(CASE WHEN decided_at >= DATE_FORMAT(UTC_TIMESTAMP(), '%Y-%m-01') THEN amount END), 0) AS month
       FROM payments WHERE status = 'approved'`,
    );
    revenue = { all: Number(r.all_time), month: Number(r.month) };
    pending = await query(
      `SELECT p.id, p.method, p.amount, p.reference, p.payer_name, p.created_at, i.id AS inv_id, i.code, i.design_slug, i.data, u.email
       FROM payments p JOIN invitations i ON i.id = p.invitation_id JOIN users u ON u.id = i.user_id
       WHERE p.status = 'pending' ORDER BY p.created_at`,
    );
  } catch (err) {
    if (!isMissingPayments(err)) throw err;
    paymentsReady = false;
  }

  const where: string[] = [];
  const params: unknown[] = [];
  if (filter === "unpaid") where.push("i.paid = 0");
  if (filter === "paid") where.push("i.paid = 1 AND i.status = 'draft'");
  if (filter === "live") where.push("i.status = 'published'");
  if (filter === "pending" && paymentsReady) where.push("EXISTS (SELECT 1 FROM payments p WHERE p.invitation_id = i.id AND p.status = 'pending')");
  const term = q.trim().slice(0, 60);
  if (term) {
    const like = `%${term.replace(/[\\%_]/g, (c) => "\\" + c)}%`;
    where.push("(i.code LIKE ? OR u.email LIKE ? OR i.data LIKE ?)");
    params.push(like, like, like);
  }
  const orders = await query<{ id: string; code: string; design_slug: string; data: string; paid: number; status: string; created_at: Date; email: string }>(
    `SELECT i.id, i.code, i.design_slug, i.data, i.paid, i.status, i.created_at, u.email
     FROM invitations i JOIN users u ON u.id = i.user_id
     ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY i.created_at DESC LIMIT 200`,
    params,
  );
  const pendingIds = new Set(pending.map((p) => p.inv_id));

  return (
    <section className="section admin">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Admin</p>
            <h1 className="section-title">Orders &amp; payments</h1>
          </div>
          <div className="admin-head-links">
            <Link className="btn btn-ghost" href="/admin/settings">Payment settings</Link>
            <Link className="btn btn-ghost" href="/dashboard">My invitations</Link>
          </div>
        </div>

        {!paymentsReady && (
          <p className="notice notice-error">
            Payments are not switched on yet: run <b>db/migrations/003_payments.sql</b> on the database, then reload.
          </p>
        )}

        <div className="admin-stats">
          <div><b>{Number(stats.total)}</b><span>orders</span></div>
          <div><b>{Number(stats.today)}</b><span>new today</span></div>
          <div><b>{Number(stats.paid)}</b><span>paid</span></div>
          <div><b>{Number(stats.live)}</b><span>live</span></div>
          <div><b>{formatPrice(revenue.month)}</b><span>this month</span></div>
          <div><b>{formatPrice(revenue.all)}</b><span>all time</span></div>
        </div>

        <h2 className="panel-title">Payments to check {pending.length > 0 && <span className="count-pill">{pending.length}</span>}</h2>
        {pending.length === 0 ? (
          <p className="muted">Nothing waiting. New payments from customers appear here.</p>
        ) : (
          <ul className="admin-pay-list">
            {pending.map((p) => {
              const d = getDesign(p.design_slug);
              const data = parseInviteData(p.data);
              return (
                <PaymentReview
                  key={p.id}
                  id={p.id}
                  title={d ? coupleTitle(data, d.category === "birthday") : p.code}
                  orderHref={`/admin/orders/${p.inv_id}`}
                  code={p.code}
                  email={p.email}
                  method={METHODS[p.method] ?? p.method}
                  amount={formatPrice(p.amount)}
                  reference={p.reference}
                  payer={p.payer_name}
                  when={when(p.created_at)}
                />
              );
            })}
          </ul>
        )}

        <h2 className="panel-title admin-orders-title">All orders</h2>
        <form className="admin-filters" action="/admin">
          <input name="q" defaultValue={term} placeholder="Search code, email or names" />
          <select name="f" defaultValue={filter}>
            {FILTERS.map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>
          <button className="btn btn-small">Search</button>
          {(term || filter !== "all") && <Link className="link small" href="/admin">Clear</Link>}
        </form>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Design</th>
                <th>Price</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const d = getDesign(o.design_slug);
                const data = parseInviteData(o.data);
                const state = o.status === "published" ? ["live", "Live"] : o.paid ? ["paid", "Paid"] : pendingIds.has(o.id) ? ["check", "Check payment"] : ["draft", "Unpaid"];
                return (
                  <tr key={o.id}>
                    <td>
                      <Link className="link" href={`/admin/orders/${o.id}`}>
                        {d ? coupleTitle(data, d.category === "birthday") : o.code}
                      </Link>
                      <small className="muted">{o.code}</small>
                    </td>
                    <td className="small">{o.email}</td>
                    <td className="small">{d?.name ?? o.design_slug}</td>
                    <td className="small">{d ? formatPrice(d.price) : "—"}</td>
                    <td><span className={`state-pill s-${state[0]}`}>{state[1]}</span></td>
                    <td className="small muted">{when(o.created_at)}</td>
                  </tr>
                );
              })}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="muted">No orders match.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
