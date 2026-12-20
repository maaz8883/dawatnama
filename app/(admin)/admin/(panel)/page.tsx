import { IconCash, IconCircleCheck, IconClock, IconReceipt, IconUsers, IconWorld } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import AdminPage, { MissingTable } from "@/components/admin/AdminPage";
import PaymentButtons from "@/components/admin/PaymentButtons";
import { requireAdmin } from "@/lib/admin";
import { loadPayments, loadRevenue, orderTitle } from "@/lib/admin-data";
import { orderState, STATE_BADGE, when } from "@/lib/admin-format";
import { query } from "@/lib/db";
import { getDesign } from "@/lib/designs";
import { METHODS } from "@/lib/payments";
import { formatPrice } from "@/lib/site";

export const metadata: Metadata = { title: "Dashboard" };

function Stat({ icon, color, value, label, sub }: { icon: React.ReactNode; color: string; value: React.ReactNode; label: string; sub?: string }) {
  return (
    <div className="col-sm-6 col-lg-3">
      <div className="card card-sm">
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-auto">
              <span className={`stat-icon bg-${color} text-white`}>{icon}</span>
            </div>
            <div className="col">
              <div className="font-weight-medium h3 mb-0">{value}</div>
              <div className="text-secondary">{label}{sub && <span className="ms-1 small">· {sub}</span>}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function AdminDashboard() {
  const admin = await requireAdmin("/admin");
  const [[stats], [users], revenue, pending] = await Promise.all([
    query<{ total: number; paid: number; live: number; today: number }>(
      `SELECT COUNT(*) AS total, COALESCE(SUM(paid), 0) AS paid, COALESCE(SUM(status = 'published'), 0) AS live,
              COALESCE(SUM(created_at >= UTC_DATE()), 0) AS today FROM invitations`,
    ),
    query<{ n: number }>("SELECT COUNT(*) AS n FROM users"),
    loadRevenue(),
    loadPayments("pending", 50),
  ]);
  const recent = await query<{ id: string; code: string; design_slug: string; data: string; paid: number; status: string; created_at: Date; email: string }>(
    `SELECT i.id, i.code, i.design_slug, i.data, i.paid, i.status, i.created_at, u.email
     FROM invitations i JOIN users u ON u.id = i.user_id ORDER BY i.created_at DESC LIMIT 8`,
  );
  const pendingIds = new Set((pending ?? []).map((p) => p.inv_id));

  return (
    <AdminPage pretitle={`Welcome, ${admin.name || admin.username}`} title="Dashboard">
      {pending === null && <MissingTable file="db/migrations/003_payments.sql" what="Payments" />}
      <div className="row row-deck row-cards mb-3">
        <Stat icon={<IconReceipt size={22} />} color="primary" value={Number(stats.total)} label="Orders" sub={`${Number(stats.today)} today`} />
        <Stat icon={<IconClock size={22} />} color="orange" value={pending?.length ?? 0} label="Payments to check" />
        <Stat icon={<IconCircleCheck size={22} />} color="green" value={Number(stats.paid)} label="Paid orders" sub={`${Number(stats.live)} live`} />
        <Stat icon={<IconUsers size={22} />} color="azure" value={Number(users.n)} label="Customers" />
        <Stat icon={<IconCash size={22} />} color="teal" value={formatPrice(revenue?.today ?? 0)} label="Earned today" />
        <Stat icon={<IconCash size={22} />} color="teal" value={formatPrice(revenue?.month ?? 0)} label="This month" />
        <Stat icon={<IconCash size={22} />} color="indigo" value={formatPrice(revenue?.all ?? 0)} label="All time" />
        <Stat icon={<IconWorld size={22} />} color="purple" value={Number(stats.live)} label="Live invitations" />
      </div>

      <div className="row row-cards">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Payments to check</h3>
              <div className="card-actions">
                <Link href="/admin/payments" className="btn btn-sm">All payments</Link>
              </div>
            </div>
            {pending && pending.length > 0 ? (
              <div className="table-responsive">
                <table className="table card-table table-vcenter">
                  <thead>
                    <tr><th>Order</th><th>Amount</th><th>Method</th><th>Transaction ID</th><th>Sent</th><th /></tr>
                  </thead>
                  <tbody>
                    {pending.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <Link href={`/admin/orders/${p.inv_id}`}>{orderTitle(p)}</Link>
                          <div className="text-secondary small">{p.email}</div>
                        </td>
                        <td className="fw-bold">{formatPrice(p.amount)}</td>
                        <td>{METHODS[p.method] ?? p.method}{p.payer_name && <div className="text-secondary small">from {p.payer_name}</div>}</td>
                        <td><code>{p.reference}</code></td>
                        <td className="text-secondary">{when(p.created_at)}</td>
                        <td><PaymentButtons id={p.id} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="card-body text-secondary">Nothing waiting. New payments from customers appear here.</div>
            )}
          </div>
        </div>

        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Latest orders</h3>
              <div className="card-actions">
                <Link href="/admin/orders" className="btn btn-sm">All orders</Link>
              </div>
            </div>
            <div className="table-responsive">
              <table className="table card-table table-vcenter">
                <thead>
                  <tr><th>Order</th><th>Design</th><th>Price</th><th>Status</th><th>Created</th></tr>
                </thead>
                <tbody>
                  {recent.map((o) => {
                    const d = getDesign(o.design_slug);
                    const [cls, label] = STATE_BADGE[orderState(o, pendingIds.has(o.id))];
                    return (
                      <tr key={o.id}>
                        <td>
                          <Link href={`/admin/orders/${o.id}`}>{orderTitle(o)}</Link>
                          <div className="text-secondary small">{o.email}</div>
                        </td>
                        <td>{d?.name ?? o.design_slug}</td>
                        <td>{d ? formatPrice(d.price) : "—"}</td>
                        <td><span className={`badge ${cls}`}>{label}</span></td>
                        <td className="text-secondary">{when(o.created_at)}</td>
                      </tr>
                    );
                  })}
                  {recent.length === 0 && (
                    <tr><td colSpan={5} className="text-secondary">No orders yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AdminPage>
  );
}
