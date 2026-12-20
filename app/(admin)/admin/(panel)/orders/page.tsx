import { IconSearch } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import AdminPage from "@/components/admin/AdminPage";
import Avatar from "@/components/admin/Avatar";
import { requireAdmin } from "@/lib/admin";
import { orderTitle } from "@/lib/admin-data";
import { likeTerm, orderState, STATE_BADGE, when } from "@/lib/admin-format";
import { query } from "@/lib/db";
import { getDesign } from "@/lib/designs";
import { isMissingPayments } from "@/lib/payments";
import { formatPrice } from "@/lib/site";

export const metadata: Metadata = { title: "Orders" };

const FILTERS = [
  ["all", "All"],
  ["check", "Check payment"],
  ["unpaid", "Unpaid"],
  ["paid", "Paid · not live"],
  ["live", "Live"],
] as const;
const PER_PAGE = 50;

type Search = { searchParams: Promise<{ q?: string; f?: string; p?: string }> };

export default async function AdminOrders({ searchParams }: Search) {
  await requireAdmin("/admin/orders");
  const { q = "", f = "all", p = "1" } = await searchParams;
  const filter = FILTERS.some(([k]) => k === f) ? f : "all";
  const page = Math.max(1, Math.min(1000, parseInt(p, 10) || 1));
  const term = q.trim().slice(0, 60);

  let pendingIds = new Set<string>();
  let paymentsReady = true;
  try {
    pendingIds = new Set((await query<{ invitation_id: string }>("SELECT DISTINCT invitation_id FROM payments WHERE status = 'pending'")).map((r) => r.invitation_id));
  } catch (err) {
    if (!isMissingPayments(err)) throw err;
    paymentsReady = false;
  }

  const where: string[] = [];
  const params: unknown[] = [];
  if (filter === "unpaid") where.push("i.paid = 0");
  if (filter === "paid") where.push("i.paid = 1 AND i.status = 'draft'");
  if (filter === "live") where.push("i.status = 'published'");
  if (filter === "check") where.push(paymentsReady ? "EXISTS (SELECT 1 FROM payments p WHERE p.invitation_id = i.id AND p.status = 'pending')" : "1 = 0");
  if (term) {
    const like = likeTerm(term);
    where.push("(i.code LIKE ? OR u.email LIKE ? OR i.data LIKE ?)");
    params.push(like, like, like);
  }
  const whereSql = where.length ? "WHERE " + where.join(" AND ") : "";
  const [[count], orders] = await Promise.all([
    query<{ n: number }>(`SELECT COUNT(*) AS n FROM invitations i JOIN users u ON u.id = i.user_id ${whereSql}`, params),
    query<{ id: string; code: string; design_slug: string; data: string; paid: number; status: string; created_at: Date; email: string }>(
      `SELECT i.id, i.code, i.design_slug, i.data, i.paid, i.status, i.created_at, u.email
       FROM invitations i JOIN users u ON u.id = i.user_id ${whereSql}
       ORDER BY i.created_at DESC LIMIT ${PER_PAGE} OFFSET ${(page - 1) * PER_PAGE}`,
      params,
    ),
  ]);
  const total = Number(count.n);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const href = (over: Record<string, string | number>) => {
    const sp = new URLSearchParams({ ...(term ? { q: term } : {}), ...(filter !== "all" ? { f: filter } : {}), ...Object.fromEntries(Object.entries(over).map(([k, v]) => [k, String(v)])) });
    return `/admin/orders${sp.size ? "?" + sp : ""}`;
  };

  const filterHref = (k: string) => {
    const sp = new URLSearchParams();
    if (term) sp.set("q", term);
    if (k !== "all") sp.set("f", k);
    return `/admin/orders${sp.size ? "?" + sp : ""}`;
  };

  return (
    <AdminPage pretitle="Orders" title={`${total} order${total === 1 ? "" : "s"}`}>
      <div className="card">
        <div className="card-header flex-wrap gap-2">
          <ul className="nav nav-pills">
            {FILTERS.map(([k, label]) => (
              <li className="nav-item" key={k}>
                <Link className={`nav-link${filter === k ? " active" : ""}`} href={filterHref(k)}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <form className="ms-auto" action="/admin/orders">
            {filter !== "all" && <input type="hidden" name="f" value={filter} />}
            <div className="input-icon">
              <span className="input-icon-addon"><IconSearch size={16} /></span>
              <input className="form-control" name="q" defaultValue={term} placeholder="Code, email or names…" aria-label="Search orders" />
            </div>
          </form>
        </div>
        <div className="table-responsive">
          <table className="table card-table table-vcenter table-hover">
            <thead>
              <tr><th>Order</th><th>Customer</th><th>Design</th><th>Price</th><th>Status</th><th>Created</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const d = getDesign(o.design_slug);
                const [cls, label] = STATE_BADGE[orderState(o, pendingIds.has(o.id))];
                return (
                  <tr key={o.id}>
                    <td>
                      <Link href={`/admin/orders/${o.id}`} className="fw-medium">{orderTitle(o)}</Link>
                      <div className="text-secondary small"><code>{o.code}</code></div>
                    </td>
                    <td><div className="d-flex align-items-center gap-2"><Avatar name={o.email} size="xs" /><span className="text-break-all">{o.email}</span></div></td>
                    <td>{d?.name ?? o.design_slug}<div className="text-secondary small">{d?.tier}</div></td>
                    <td>{d ? formatPrice(d.price) : "—"}</td>
                    <td><span className={`badge badge-dot-status ${cls}`}>{label}</span></td>
                    <td className="text-secondary">{when(o.created_at)}</td>
                  </tr>
                );
              })}
              {orders.length === 0 && (
                <tr><td colSpan={6} className="text-secondary py-4 text-center">No orders match.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {pages > 1 && (
          <div className="card-footer d-flex align-items-center">
            <p className="m-0 text-secondary">Page {page} of {pages}</p>
            <ul className="pagination m-0 ms-auto">
              <li className={`page-item${page <= 1 ? " disabled" : ""}`}><Link className="page-link" href={href({ p: page - 1 })}>Previous</Link></li>
              <li className={`page-item${page >= pages ? " disabled" : ""}`}><Link className="page-link" href={href({ p: page + 1 })}>Next</Link></li>
            </ul>
          </div>
        )}
      </div>
    </AdminPage>
  );
}
