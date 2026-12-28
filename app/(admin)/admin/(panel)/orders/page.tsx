import { IconCircleCheck, IconClock, IconInbox, IconReceipt, IconSearch, IconWorld, IconX } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import AdminPage, { Empty, StatStrip } from "@/components/admin/AdminPage";
import Avatar from "@/components/admin/Avatar";
import { requireAdmin } from "@/lib/admin";
import { orderTitle } from "@/lib/admin-data";
import { likeTerm, orderState, STATE_BADGE, when } from "@/lib/admin-format";
import { query } from "@/lib/db";
import { getDesign } from "@/lib/card-designs";
import { isMissingPayments } from "@/lib/payments";
import { formatPrice } from "@/lib/site";

export const metadata: Metadata = { title: "Orders" };

const FILTERS = ["all", "check", "unpaid", "paid", "live"] as const;
const PER_PAGE = 50;
const PENDING = "EXISTS (SELECT 1 FROM payments p WHERE p.invitation_id = i.id AND p.status = 'pending')";

type Search = { searchParams: Promise<{ q?: string; f?: string; p?: string }> };

export default async function AdminOrders({ searchParams }: Search) {
  await requireAdmin("/admin/orders");
  const { q = "", f = "all", p = "1" } = await searchParams;
  const filter = (FILTERS as readonly string[]).includes(f) ? f : "all";
  const page = Math.max(1, Math.min(1000, parseInt(p, 10) || 1));
  const term = q.trim().slice(0, 60);

  let paymentsReady = true;
  let pendingIds = new Set<string>();
  try {
    pendingIds = new Set((await query<{ invitation_id: string }>("SELECT DISTINCT invitation_id FROM payments WHERE status = 'pending'")).map((r) => r.invitation_id));
  } catch (err) {
    if (!isMissingPayments(err)) throw err;
    paymentsReady = false;
  }
  const pend = paymentsReady ? PENDING : "1 = 0";

  // Counts per filter, within the current search.
  const searchWhere: string[] = [];
  const params: unknown[] = [];
  if (term) {
    const like = likeTerm(term);
    searchWhere.push("(i.code LIKE ? OR u.email LIKE ? OR i.data LIKE ?)");
    params.push(like, like, like);
  }
  const base = `FROM invitations i JOIN users u ON u.id = i.user_id ${searchWhere.length ? "WHERE " + searchWhere.join(" AND ") : ""}`;
  const [c] = await query<{ total: number; check_n: number; unpaid: number; paid: number; live: number }>(
    `SELECT COUNT(*) AS total, COALESCE(SUM(i.paid = 0 AND ${pend}), 0) AS check_n, COALESCE(SUM(i.paid = 0), 0) AS unpaid,
            COALESCE(SUM(i.paid = 1 AND i.status = 'draft'), 0) AS paid, COALESCE(SUM(i.status = 'published'), 0) AS live ${base}`,
    params,
  );
  const counts: Record<string, number> = { all: Number(c.total), check: Number(c.check_n), unpaid: Number(c.unpaid), paid: Number(c.paid), live: Number(c.live) };

  const where = [...searchWhere];
  if (filter === "unpaid") where.push("i.paid = 0");
  if (filter === "paid") where.push("i.paid = 1 AND i.status = 'draft'");
  if (filter === "live") where.push("i.status = 'published'");
  if (filter === "check") where.push(`i.paid = 0 AND ${pend}`);
  const whereSql = where.length ? "WHERE " + where.join(" AND ") : "";
  const orders = await query<{ id: string; code: string; design_slug: string; data: string; paid: number; status: string; created_at: Date; email: string }>(
    `SELECT i.id, i.code, i.design_slug, i.data, i.paid, i.status, i.created_at, u.email
     FROM invitations i JOIN users u ON u.id = i.user_id ${whereSql}
     ORDER BY i.created_at DESC LIMIT ${PER_PAGE} OFFSET ${(page - 1) * PER_PAGE}`,
    params,
  );
  const total = counts[filter];
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const href = (over: { f?: string; p?: number }) => {
    const sp = new URLSearchParams();
    if (term) sp.set("q", term);
    const ff = over.f ?? filter;
    if (ff !== "all") sp.set("f", ff);
    if (over.p && over.p > 1) sp.set("p", String(over.p));
    return `/admin/orders${sp.size ? "?" + sp : ""}`;
  };

  return (
    <AdminPage
      pretitle="Sales"
      title="Orders"
      icon={<IconReceipt size={24} />}
      description={term ? <>Showing results for “{term}”. <Link href={filter === "all" ? "/admin/orders" : `/admin/orders?f=${filter}`}>Clear search</Link></> : "Every invitation customers have created, newest first."}
    >
      <StatStrip
        items={[
          { label: "All orders", value: counts.all, icon: <IconReceipt size={20} />, tone: "teal", href: href({ f: "all" }), active: filter === "all" },
          { label: "Payment to check", value: counts.check, icon: <IconClock size={20} />, tone: "orange", href: href({ f: "check" }), active: filter === "check" },
          { label: "Unpaid", value: counts.unpaid, icon: <IconX size={20} />, tone: "red", href: href({ f: "unpaid" }), active: filter === "unpaid" },
          { label: "Paid · not live", value: counts.paid, icon: <IconCircleCheck size={20} />, tone: "gold", href: href({ f: "paid" }), active: filter === "paid" },
          { label: "Live", value: counts.live, icon: <IconWorld size={20} />, tone: "green", href: href({ f: "live" }), active: filter === "live" },
        ]}
      />

      <div className="card">
        <div className="card-header admin-card-toolbar">
          <h3 className="card-title">{total} order{total === 1 ? "" : "s"}</h3>
          <form className="admin-inline-search ms-auto" action="/admin/orders" role="search">
            {filter !== "all" && <input type="hidden" name="f" value={filter} />}
            <IconSearch size={16} />
            <input name="q" defaultValue={term} placeholder="Names, email or code…" aria-label="Search orders" />
          </form>
        </div>
        <div className="table-responsive">
          <table className="table card-table table-vcenter table-hover admin-table">
            <thead>
              <tr><th>Order</th><th>Customer</th><th>Design</th><th className="text-end">Price</th><th>Status</th><th>Created</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const d = getDesign(o.design_slug);
                const [cls, label] = STATE_BADGE[orderState(o, pendingIds.has(o.id))];
                return (
                  <tr key={o.id}>
                    <td>
                      <Link href={`/admin/orders/${o.id}`} className="fw-semibold">{orderTitle(o)}</Link>
                      <div className="text-secondary small"><code>{o.code}</code></div>
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <Avatar name={o.email} size="xs" />
                        <span className="text-break-all small">{o.email}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`design-chip theme-${d?.theme ?? "none"}`}>{d?.name ?? o.design_slug}</span>
                      <div className="text-secondary small mt-1">{d?.tier}</div>
                    </td>
                    <td className="text-end fw-semibold text-nowrap">{d ? formatPrice(d.price) : "—"}</td>
                    <td><span className={`badge badge-dot-status ${cls}`}>{label}</span></td>
                    <td className="text-secondary text-nowrap">{when(o.created_at)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {orders.length === 0 && <Empty icon={<IconInbox size={26} />} title="No orders here" text={term ? "Try a different search." : "Orders that match this filter will appear here."} />}
        </div>
        {pages > 1 && (
          <div className="card-footer d-flex align-items-center">
            <p className="m-0 text-secondary small">Page {page} of {pages} · {total} orders</p>
            <ul className="pagination m-0 ms-auto">
              <li className={`page-item${page <= 1 ? " disabled" : ""}`}><Link className="page-link" href={href({ p: page - 1 })}>← Previous</Link></li>
              <li className={`page-item${page >= pages ? " disabled" : ""}`}><Link className="page-link" href={href({ p: page + 1 })}>Next →</Link></li>
            </ul>
          </div>
        )}
      </div>
    </AdminPage>
  );
}
