import { IconArrowLeft, IconMail } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdminPage from "@/components/admin/AdminPage";
import OrderActions from "@/components/admin/OrderActions";
import PaymentButtons from "@/components/admin/PaymentButtons";
import { requireAdmin } from "@/lib/admin";
import { orderTitle } from "@/lib/admin-data";
import { orderState, PAY_BADGE, STATE_BADGE, when } from "@/lib/admin-format";
import { query } from "@/lib/db";
import { formatDate, getDesign } from "@/lib/designs";
import { isMissingTable } from "@/lib/guest-data";
import { parseInviteData } from "@/lib/invite";
import { isMissingPayments, METHODS } from "@/lib/payments";
import { formatPrice } from "@/lib/site";

export const metadata: Metadata = { title: "Order" };

type Pay = { id: string; method: string; amount: number; reference: string; payer_name: string; status: string; note: string; decided_by: string | null; decided_at: Date | null; created_at: Date };

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin(`/admin/orders/${id}`);
  const [o] = await query<{ id: string; code: string; design_slug: string; data: string; paid: number; status: string; created_at: Date; published_at: Date | null; email: string; user_id: string }>(
    `SELECT i.id, i.code, i.design_slug, i.data, i.paid, i.status, i.created_at, i.published_at, u.email, u.id AS user_id
     FROM invitations i JOIN users u ON u.id = i.user_id WHERE i.id = ?`,
    [id],
  );
  const design = o && getDesign(o.design_slug);
  if (!o || !design) notFound();
  const data = parseInviteData(o.data);

  let payments: Pay[] = [];
  try {
    payments = await query<Pay>("SELECT id, method, amount, reference, payer_name, status, note, decided_by, decided_at, created_at FROM payments WHERE invitation_id = ? ORDER BY created_at DESC", [o.id]);
  } catch (err) {
    if (!isMissingPayments(err)) throw err;
  }
  let guests = 0;
  let replies = { n: 0, coming: 0, declined: 0 };
  try {
    const [[g], [r]] = await Promise.all([
      query<{ n: number }>("SELECT COUNT(*) AS n FROM guests WHERE invitation_id = ?", [o.id]),
      query<{ n: number; coming: number; declined: number }>(
        "SELECT COUNT(*) AS n, COALESCE(SUM(CASE WHEN attending = 1 THEN party END), 0) AS coming, COALESCE(SUM(attending = 0), 0) AS declined FROM rsvps WHERE invitation_id = ?",
        [o.id],
      ),
    ]);
    guests = Number(g.n);
    replies = { n: Number(r.n), coming: Number(r.coming), declined: Number(r.declined) };
  } catch (err) {
    if (!isMissingTable(err)) throw err;
  }
  const state = orderState(o, payments.some((p) => p.status === "pending"));
  const [cls, label] = STATE_BADGE[state];
  const live = o.status === "published";

  return (
    <AdminPage
      pretitle={<Link href="/admin/orders" className="text-reset"><IconArrowLeft size={14} /> Orders</Link>}
      title={<>{orderTitle(o)} <span className={`badge ${cls} ms-2 align-middle`}>{label}</span></>}
    >
      <div className="row row-cards">
        <div className="col-lg-8">
          <div className="row row-cards">
            <div className="col-12">
              <div className="card">
                <div className="card-body">
                  <div className="datagrid">
                    <div className="datagrid-item"><div className="datagrid-title">Customer</div><div className="datagrid-content text-break-all"><Link href={`/admin/customers?q=${encodeURIComponent(o.email)}`}>{o.email}</Link></div></div>
                    <div className="datagrid-item"><div className="datagrid-title">Design</div><div className="datagrid-content">{design.name} · {design.tier}</div></div>
                    <div className="datagrid-item"><div className="datagrid-title">Price</div><div className="datagrid-content">{formatPrice(design.price)}</div></div>
                    <div className="datagrid-item"><div className="datagrid-title">Code</div><div className="datagrid-content"><code>{o.code}</code></div></div>
                    <div className="datagrid-item"><div className="datagrid-title">Created</div><div className="datagrid-content">{when(o.created_at, true)}</div></div>
                    <div className="datagrid-item"><div className="datagrid-title">Live since</div><div className="datagrid-content">{live ? when(o.published_at, true) : "Not live"}</div></div>
                    <div className="datagrid-item"><div className="datagrid-title">Guests</div><div className="datagrid-content">{guests}</div></div>
                    <div className="datagrid-item"><div className="datagrid-title">Replies</div><div className="datagrid-content">{replies.n} · {replies.coming} coming · {replies.declined} can&apos;t come</div></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12">
              <OrderActions id={o.id} paid={Boolean(o.paid)} live={live} link={live ? `/i/${o.code}` : null} />
            </div>

            <div className="col-12">
              <div className="card">
                <div className="card-header"><h3 className="card-title">Payments</h3></div>
                {payments.length === 0 ? (
                  <div className="card-body text-secondary">No payments yet.</div>
                ) : (
                  <div className="table-responsive">
                    <table className="table card-table table-vcenter">
                      <thead><tr><th>Status</th><th>Amount</th><th>Method</th><th>Transaction ID</th><th>Sent</th><th /></tr></thead>
                      <tbody>
                        {payments.map((p) => {
                          const [pc, pl] = PAY_BADGE[p.status] ?? ["bg-secondary-lt", p.status];
                          return (
                            <tr key={p.id}>
                              <td>
                                <span className={`badge ${pc}`}>{pl}</span>
                                {p.decided_at && <div className="text-secondary small">{when(p.decided_at)}{p.decided_by && ` by ${p.decided_by}`}</div>}
                                {p.note && <div className="small">Note: {p.note}</div>}
                              </td>
                              <td className="fw-bold">{formatPrice(p.amount)}</td>
                              <td>{METHODS[p.method] ?? p.method}{p.payer_name && <div className="text-secondary small">from {p.payer_name}</div>}</td>
                              <td>{p.reference ? <code>{p.reference}</code> : "—"}</td>
                              <td className="text-secondary">{when(p.created_at)}</td>
                              <td>{p.status === "pending" && <PaymentButtons id={p.id} />}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            <div className="col-12">
              <div className="card">
                <div className="card-header"><h3 className="card-title">Events</h3></div>
                <div className="table-responsive">
                  <table className="table card-table table-vcenter">
                    <thead><tr><th>Event</th><th>Date</th><th>Time</th><th>Venue</th></tr></thead>
                    <tbody>
                      {data.events.map((e, i) => (
                        <tr key={i}><td className="fw-medium">{e.name}</td><td>{formatDate(e.date)}</td><td>{e.time}</td><td>{e.venue}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Card preview</h3>
              <div className="card-actions">
                <a className="btn btn-sm" href={`/admin-preview/${o.id}`} target="_blank" rel="noreferrer">Full screen</a>
              </div>
            </div>
            <div className="card-body">
              <div className="order-preview">
                <iframe src={`/admin-preview/${o.id}`} title="Invitation preview" loading="lazy" />
              </div>
              <p className="text-secondary small mt-2 mb-0 text-center">Exactly what guests see. Tap the seal to open it.</p>
            </div>
          </div>
          <a className="btn btn-outline-primary w-100 mt-3" href={`mailto:${o.email}?subject=${encodeURIComponent(`Your DawatBhejo order ${o.code}`)}`}>
            <IconMail size={18} className="me-1" /> Email the customer
          </a>
        </div>
      </div>
    </AdminPage>
  );
}
