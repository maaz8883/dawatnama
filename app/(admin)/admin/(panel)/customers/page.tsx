import { IconCash, IconSearch, IconUserCheck, IconUserPlus, IconUsers } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import AdminPage, { Empty, StatStrip } from "@/components/admin/AdminPage";
import Avatar from "@/components/admin/Avatar";
import { requireAdmin } from "@/lib/admin";
import { likeTerm, when } from "@/lib/admin-format";
import { query } from "@/lib/db";
import { isMissingPayments } from "@/lib/payments";
import { formatPrice } from "@/lib/site";

export const metadata: Metadata = { title: "Customers" };

type Row = { id: string; email: string; created_at: Date; orders: number; paid: number; live: number; last_order: Date | null };

export default async function AdminCustomers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin("/admin/customers");
  const { q = "" } = await searchParams;
  const term = q.trim().slice(0, 80);
  const rows = await query<Row>(
    `SELECT u.id, u.email, u.created_at, COUNT(i.id) AS orders, COALESCE(SUM(i.paid), 0) AS paid,
            COALESCE(SUM(i.status = 'published'), 0) AS live, MAX(i.created_at) AS last_order
     FROM users u LEFT JOIN invitations i ON i.user_id = u.id
     ${term ? "WHERE u.email LIKE ?" : ""}
     GROUP BY u.id, u.email, u.created_at ORDER BY u.created_at DESC LIMIT 300`,
    term ? [likeTerm(term)] : [],
  );

  const [totals] = await query<{ total: number; week: number; buyers: number }>(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(u.created_at >= UTC_TIMESTAMP() - INTERVAL 7 DAY), 0) AS week,
            (SELECT COUNT(DISTINCT user_id) FROM invitations WHERE paid = 1) AS buyers
     FROM users u`,
  );

  // Money each customer has paid (approved payments). Optional: the payments table may not exist yet.
  const spent = new Map<string, number>();
  let spentAll = 0;
  try {
    const sums = await query<{ user_id: string; total: number }>(
      `SELECT i.user_id, SUM(p.amount) AS total FROM payments p JOIN invitations i ON i.id = p.invitation_id
       WHERE p.status = 'approved' GROUP BY i.user_id`,
    );
    for (const s of sums) {
      spent.set(s.user_id, Number(s.total));
      spentAll += Number(s.total);
    }
  } catch (err) {
    if (!isMissingPayments(err)) throw err;
  }

  const total = Number(totals.total);
  const buyers = Number(totals.buyers);

  return (
    <AdminPage pretitle="People" title="Customers" icon={<IconUsers size={24} />} description="Everyone who has made an account, what they ordered and what they paid.">
      <StatStrip
        items={[
          { label: "Customers", value: total, icon: <IconUsers size={20} />, tone: "teal" },
          { label: "New this week", value: Number(totals.week), icon: <IconUserPlus size={20} />, tone: "violet" },
          { label: "Have paid", value: buyers, sub: total ? `${Math.round((buyers / total) * 100)}% of customers` : undefined, icon: <IconUserCheck size={20} />, tone: "green" },
          { label: "Paid in total", value: formatPrice(spentAll), icon: <IconCash size={20} />, tone: "gold" },
        ]}
      />
      <div className="card">
        <div className="card-header admin-card-toolbar">
          <h3 className="card-title">
            {term ? <>Results for &ldquo;{term}&rdquo;</> : "All customers"}
            <span className="admin-tab-count ms-2">{rows.length}{rows.length === 300 ? "+" : ""}</span>
          </h3>
          <form action="/admin/customers" className="admin-inline-search">
            <IconSearch size={16} aria-hidden />
            <input name="q" defaultValue={term} placeholder="Search email…" aria-label="Search customers" />
            {term && <Link href="/admin/customers" className="small">Clear</Link>}
          </form>
        </div>
        <div className="table-responsive">
          <table className="table card-table table-vcenter admin-table">
            <thead>
              <tr><th>Customer</th><th>Orders</th><th>Paid</th><th>Live</th><th className="text-end">Spent</th><th>Last order</th><th /></tr>
            </thead>
            <tbody>
              {rows.map((u) => {
                const money = spent.get(u.id) ?? 0;
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <Avatar name={u.email} />
                        <div className="overflow-hidden">
                          <div className="fw-semibold text-truncate">{u.email}</div>
                          <div className="text-secondary small">Joined {when(u.created_at, true)}</div>
                        </div>
                      </div>
                    </td>
                    <td>{Number(u.orders)}</td>
                    <td>{Number(u.paid) > 0 ? <span className="badge badge-dot-status bg-green-lt">{Number(u.paid)}</span> : <span className="text-secondary">0</span>}</td>
                    <td>{Number(u.live) > 0 ? <span className="badge badge-dot-status bg-teal-lt">{Number(u.live)}</span> : <span className="text-secondary">0</span>}</td>
                    <td className="text-end fw-semibold text-nowrap">{money ? formatPrice(money) : <span className="text-secondary fw-normal">—</span>}</td>
                    <td className="text-secondary text-nowrap">{u.last_order ? when(u.last_order) : "—"}</td>
                    <td className="text-end">
                      {Number(u.orders) > 0 && (
                        <Link className="btn btn-sm btn-ghost-primary" href={`/admin/orders?q=${encodeURIComponent(u.email)}`}>Orders</Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && <Empty icon={<IconUsers size={26} />} title={term ? "No customer matches" : "No customers yet"} text={term ? "Try part of the email." : "Customers appear when they log in for the first time."} />}
        </div>
      </div>
    </AdminPage>
  );
}
