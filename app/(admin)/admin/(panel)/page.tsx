import {
  IconArrowDownRight,
  IconArrowRight,
  IconArrowUpRight,
  IconCash,
  IconCircleCheck,
  IconCreditCard,
  IconReceipt,
  IconSparkles,
  IconUsers,
  IconWorld,
  IconX,
} from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import AdminPage, { MissingTable } from "@/components/admin/AdminPage";
import Avatar from "@/components/admin/Avatar";
import { DailyBars, Sparkline } from "@/components/admin/Charts";
import PaymentButtons from "@/components/admin/PaymentButtons";
import { requireAdmin } from "@/lib/admin";
import { loadPayments, orderTitle, planLabel } from "@/lib/admin-data";
import { orderState, STATE_BADGE, when } from "@/lib/admin-format";
import { loadActivity, loadDashboardStats, type Activity } from "@/lib/admin-stats";
import { query } from "@/lib/db";
import { getDesign } from "@/lib/card-designs";
import { METHODS } from "@/lib/payments";
import ReceiptLinks from "@/components/admin/ReceiptLinks";
import { formatPrice } from "@/lib/site";

export const metadata: Metadata = { title: "Dashboard" };

function greeting() {
  const h = (new Date().getUTCHours() + 5) % 24;
  return h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function Trend({ value, suffix }: { value: number | null; suffix: string }) {
  if (value === null) return <span className="kpi-trend up"><IconSparkles size={14} /> new {suffix}</span>;
  const up = value >= 0;
  return (
    <span className={`kpi-trend ${value === 0 ? "flat" : up ? "up" : "down"}`}>
      {value === 0 ? null : up ? <IconArrowUpRight size={14} /> : <IconArrowDownRight size={14} />}
      {Math.abs(value)}% {suffix}
    </span>
  );
}

const ACTIVITY: Record<Activity["kind"], { icon: React.ReactNode; cls: string; text: (a: Activity) => string }> = {
  order: { icon: <IconReceipt size={16} />, cls: "act-order", text: () => "New order created" },
  payment: { icon: <IconCreditCard size={16} />, cls: "act-payment", text: (a) => `Payment of ${formatPrice(a.amount ?? 0)} sent for checking` },
  approved: { icon: <IconCircleCheck size={16} />, cls: "act-approved", text: (a) => `Payment ${formatPrice(a.amount ?? 0)} approved${a.by ? ` by ${a.by}` : ""}` },
  rejected: { icon: <IconX size={16} />, cls: "act-rejected", text: (a) => `Payment rejected${a.by ? ` by ${a.by}` : ""}` },
  live: { icon: <IconWorld size={16} />, cls: "act-live", text: () => "Invitation went live" },
};

export default async function AdminDashboard() {
  const admin = await requireAdmin("/admin");
  const [s, pending, activity, recent] = await Promise.all([
    loadDashboardStats(),
    loadPayments("pending", 20),
    loadActivity(9),
    query<{ id: string; code: string; design_slug: string; data: string; paid: number; status: string; created_at: Date; email: string }>(
      `SELECT i.id, i.code, i.design_slug, i.data, i.paid, i.status, i.created_at, u.email
       FROM invitations i JOIN users u ON u.id = i.user_id ORDER BY i.created_at DESC LIMIT 6`,
    ),
  ]);
  const pendingIds = new Set((pending ?? []).map((p) => p.inv_id));
  const pipeTotal = Math.max(1, ...(s.pipeline ?? []).map((p) => p.n));
  const designMax = Math.max(1, ...s.designs.map((d) => d.n));
  const revenue30 = s.revenue.daily30.reduce((a, d) => a + d.value, 0);
  const today = new Date().toLocaleDateString("en-PK", { timeZone: "Asia/Karachi", weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <AdminPage title={null}>
      {!s.paymentsReady && <MissingTable file="db/migrations/003_payments.sql" what="Payments" />}

      <section className="admin-hero">
        <div className="admin-hero-text">
          <div className="admin-hero-date">{today}</div>
          <h1>{greeting()}, {admin.name || admin.username}</h1>
          <p>
            {s.pendingPayments > 0
              ? `${s.pendingPayments} payment${s.pendingPayments === 1 ? " is" : "s are"} waiting for your check.`
              : "No payments waiting. Everything is up to date."}{" "}
            {s.orders.today > 0 ? `${s.orders.today} new order${s.orders.today === 1 ? "" : "s"} today.` : ""}
          </p>
          <div className="d-flex flex-wrap gap-2 mt-3">
            {s.pendingPayments > 0 ? (
              <Link href="/admin/payments" className="btn admin-hero-btn">Check payments <IconArrowRight size={16} className="ms-1" /></Link>
            ) : (
              <Link href="/admin/orders" className="btn admin-hero-btn">View orders <IconArrowRight size={16} className="ms-1" /></Link>
            )}
            <Link href="/admin/orders?f=unpaid" className="btn admin-hero-btn ghost">Unpaid orders</Link>
          </div>
        </div>
        <div className="admin-hero-figure">
          <span>Earned this month</span>
          <strong>{formatPrice(s.revenue.month)}</strong>
          <Trend value={s.revenue.change} suffix="vs last month" />
        </div>
      </section>

      <div className="row row-deck row-cards mb-3">
        {[
          { label: "Revenue this month", value: formatPrice(s.revenue.month), trend: <Trend value={s.revenue.change} suffix="vs last month" />, icon: <IconCash size={20} />, spark: s.revenue.daily30.slice(-14), sparkLabel: "Revenue, last 14 days" },
          { label: "Orders this week", value: s.orders.week, trend: <Trend value={s.orders.change} suffix="vs last week" />, icon: <IconReceipt size={20} />, spark: s.orders.daily, sparkLabel: "Orders, last 14 days" },
          { label: "Paid rate", value: `${s.orders.conversion}%`, trend: <span className="kpi-trend flat">{s.orders.paid} of {s.orders.total} orders paid</span>, icon: <IconCircleCheck size={20} /> },
          { label: "Customers", value: s.customers.total, trend: <span className="kpi-trend flat">+{s.customers.week} this week</span>, icon: <IconUsers size={20} /> },
        ].map((k) => (
          <div className="col-sm-6 col-xl-3" key={k.label}>
            <div className="card kpi-card">
              <div className="card-body">
                <div className="d-flex align-items-start justify-content-between">
                  <div>
                    <div className="kpi-label">{k.label}</div>
                    <div className="kpi-value">{k.value}</div>
                  </div>
                  <span className="kpi-icon">{k.icon}</span>
                </div>
                <div className="d-flex align-items-end justify-content-between mt-2 gap-2">
                  {k.trend}
                  {k.spark && <Sparkline data={k.spark} label={k.sparkLabel!} />}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row row-cards mb-3">
        <div className="col-lg-8">
          <div className="card h-100">
            <div className="card-header border-0 pb-0">
              <div>
                <h3 className="card-title">Revenue</h3>
                <div className="text-secondary small">Approved payments per day, last 30 days</div>
              </div>
              <div className="card-actions text-end">
                <div className="h2 mb-0">{formatPrice(revenue30)}</div>
                <div className="text-secondary small">30-day total · {formatPrice(s.revenue.all)} all time</div>
              </div>
            </div>
            <div className="card-body">
              <DailyBars data={s.revenue.daily30} unit="Rs" />
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="card h-100">
            <div className="card-header"><h3 className="card-title">Order pipeline</h3></div>
            <div className="card-body">
              {s.pipeline ? (
                <div className="pipe">
                  {s.pipeline.map((p) => (
                    <Link key={p.key} href={`/admin/orders?f=${p.key}`} className={`pipe-row pipe-${p.key}`}>
                      <div className="d-flex justify-content-between mb-1">
                        <span>{p.label}</span>
                        <b>{p.n}</b>
                      </div>
                      <div className="pipe-track"><div className="pipe-fill" style={{ width: `${(p.n / pipeTotal) * 100}%` }} /></div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-secondary mb-0">Turn on payments to see the pipeline.</p>
              )}
              <hr className="my-3" />
              <div className="kpi-label mb-2">Top designs</div>
              {s.designs.length === 0 && <p className="text-secondary mb-0">No orders yet.</p>}
              {s.designs.map((d) => (
                <div key={d.slug} className="design-row">
                  <span className="text-truncate">{d.name}</span>
                  <div className="pipe-track flex-grow-1"><div className="pipe-fill" style={{ width: `${(d.n / designMax) * 100}%` }} /></div>
                  <b>{d.n}</b>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="row row-cards">
        <div className="col-lg-8">
          <div className="card mb-3">
            <div className="card-header">
              <h3 className="card-title">Payments to check {pending && pending.length > 0 && <span className="badge bg-orange-lt ms-2">{pending.length}</span>}</h3>
              <div className="card-actions"><Link href="/admin/payments" className="btn btn-sm">All payments</Link></div>
            </div>
            {pending && pending.length > 0 ? (
              <div className="table-responsive">
                <table className="table card-table table-vcenter">
                  <tbody>
                    {pending.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <Avatar name={p.email} />
                            <div>
                              <Link href={`/admin/orders/${p.inv_id}`} className="fw-medium">{orderTitle(p)}</Link>
                              <div className="text-secondary small">{METHODS[p.method] ?? p.method}{p.reference && <> · <code>{p.reference}</code></>}{p.payer_name && ` · ${p.payer_name}`}{planLabel(p) && ` · ${planLabel(p)}`}</div>
                              <ReceiptLinks id={p.id} phone={p.phone} hasReceipt={p.has_receipt} />
                            </div>
                          </div>
                        </td>
                        <td className="fw-bold text-nowrap">{formatPrice(p.amount)}</td>
                        <td className="text-secondary text-nowrap">{when(p.created_at)}</td>
                        <td><PaymentButtons id={p.id} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="card-body admin-empty">
                <IconCircleCheck size={28} />
                <div><b>All caught up</b><div className="text-secondary">New payments from customers appear here.</div></div>
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Latest orders</h3>
              <div className="card-actions"><Link href="/admin/orders" className="btn btn-sm">All orders</Link></div>
            </div>
            <div className="table-responsive">
              <table className="table card-table table-vcenter table-hover">
                <thead><tr><th>Order</th><th>Design</th><th>Price</th><th>Status</th><th>Created</th></tr></thead>
                <tbody>
                  {recent.map((o) => {
                    const d = getDesign(o.design_slug);
                    const [cls, label] = STATE_BADGE[orderState(o, pendingIds.has(o.id))];
                    return (
                      <tr key={o.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <Avatar name={o.email} />
                            <div className="overflow-hidden">
                              <Link href={`/admin/orders/${o.id}`} className="fw-medium">{orderTitle(o)}</Link>
                              <div className="text-secondary small text-truncate">{o.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>{d?.name ?? o.design_slug}</td>
                        <td className="text-nowrap">{d ? formatPrice(d.price) : "—"}</td>
                        <td><span className={`badge badge-dot-status ${cls}`}>{label}</span></td>
                        <td className="text-secondary text-nowrap">{when(o.created_at)}</td>
                      </tr>
                    );
                  })}
                  {recent.length === 0 && <tr><td colSpan={5} className="text-secondary text-center py-4">No orders yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card h-100">
            <div className="card-header"><h3 className="card-title">Recent activity</h3></div>
            <div className="card-body">
              {activity.length === 0 ? (
                <p className="text-secondary mb-0">Nothing yet.</p>
              ) : (
                <ul className="act-list">
                  {activity.map((a, i) => {
                    const meta = ACTIVITY[a.kind];
                    return (
                      <li key={i} className={meta.cls}>
                        <span className="act-icon">{meta.icon}</span>
                        <div className="overflow-hidden">
                          <div className="act-text">{meta.text(a)}</div>
                          <Link href={`/admin/orders/${a.inv_id}`} className="small text-truncate d-block">{orderTitle(a)}</Link>
                          <div className="text-secondary small">{when(a.at)}</div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminPage>
  );
}
