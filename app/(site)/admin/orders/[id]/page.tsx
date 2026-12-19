import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import OrderActions from "@/components/admin/OrderActions";
import PaymentReview from "@/components/admin/PaymentReview";
import Invitation from "@/components/Invitation";
import { requireAdmin } from "@/lib/admin";
import { query } from "@/lib/db";
import { formatDate, getDesign } from "@/lib/designs";
import { isMissingTable } from "@/lib/guest-data";
import { coupleTitle, parseInviteData } from "@/lib/invite";
import { isMissingPayments, METHODS } from "@/lib/payments";
import { formatPrice } from "@/lib/site";

export const metadata: Metadata = { title: "Order", robots: { index: false } };

function when(d: Date | string | null) {
  if (!d) return "";
  return new Date(typeof d === "string" ? d.replace(" ", "T") + "Z" : d).toLocaleString("en-PK", {
    timeZone: "Asia/Karachi",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin(`/admin/orders/${id}`);
  const [o] = await query<{ id: string; code: string; design_slug: string; data: string; paid: number; status: string; created_at: Date; published_at: Date | null; email: string }>(
    `SELECT i.id, i.code, i.design_slug, i.data, i.paid, i.status, i.created_at, i.published_at, u.email
     FROM invitations i JOIN users u ON u.id = i.user_id WHERE i.id = ?`,
    [id],
  );
  const design = o && getDesign(o.design_slug);
  if (!o || !design) notFound();
  const data = parseInviteData(o.data);
  const isBirthday = design.category === "birthday";

  type Pay = { id: string; method: string; amount: number; reference: string; payer_name: string; status: string; note: string; decided_by: string | null; decided_at: Date | null; created_at: Date };
  let payments: Pay[] = [];
  try {
    payments = await query<Pay>(
      "SELECT id, method, amount, reference, payer_name, status, note, decided_by, decided_at, created_at FROM payments WHERE invitation_id = ? ORDER BY created_at DESC",
      [o.id],
    );
  } catch (err) {
    if (!isMissingPayments(err)) throw err;
  }
  let guests = 0;
  let replies = { n: 0, coming: 0 };
  try {
    const [[g], [r]] = await Promise.all([
      query<{ n: number }>("SELECT COUNT(*) AS n FROM guests WHERE invitation_id = ?", [o.id]),
      query<{ n: number; coming: number }>("SELECT COUNT(*) AS n, COALESCE(SUM(CASE WHEN attending = 1 THEN party END), 0) AS coming FROM rsvps WHERE invitation_id = ?", [o.id]),
    ]);
    guests = Number(g.n);
    replies = { n: Number(r.n), coming: Number(r.coming) };
  } catch (err) {
    if (!isMissingTable(err)) throw err;
  }
  const title = coupleTitle(data, isBirthday);

  return (
    <section className="section admin">
      <div className="container admin-order">
        <div className="admin-order-card">
          <Invitation theme={design.theme} data={data} compact />
        </div>
        <div>
          <Link className="link small" href="/admin">← All orders</Link>
          <h1>{title}</h1>
          <p className="muted">
            {design.name} · {design.tier} · {formatPrice(design.price)} · code <code>{o.code}</code>
          </p>
          <div className="admin-facts">
            <div><span>Customer</span><b>{o.email}</b></div>
            <div><span>Created</span><b>{when(o.created_at)}</b></div>
            <div><span>Payment</span><b>{o.paid ? "Paid" : "Unpaid"}</b></div>
            <div><span>Status</span><b>{o.status === "published" ? `Live since ${when(o.published_at)}` : "Not live"}</b></div>
            <div><span>Guests</span><b>{guests}</b></div>
            <div><span>Replies</span><b>{replies.n} ({replies.coming} coming)</b></div>
          </div>

          <OrderActions id={o.id} paid={Boolean(o.paid)} live={o.status === "published"} link={o.status === "published" ? `/i/${o.code}` : null} />

          <h2 className="panel-title">Payments</h2>
          {payments.length === 0 ? (
            <p className="muted">No payments yet.</p>
          ) : (
            <ul className="admin-pay-list">
              {payments.map((p) =>
                p.status === "pending" ? (
                  <PaymentReview
                    key={p.id}
                    id={p.id}
                    title="Waiting for your check"
                    orderHref={`/admin/orders/${o.id}`}
                    code={o.code}
                    email={o.email}
                    method={METHODS[p.method] ?? p.method}
                    amount={formatPrice(p.amount)}
                    reference={p.reference}
                    payer={p.payer_name}
                    when={when(p.created_at)}
                  />
                ) : (
                  <li key={p.id} className="admin-pay done">
                    <div className="admin-pay-main">
                      <span><span className={`state-pill ${p.status === "approved" ? "s-live" : "s-rejected"}`}>{p.status === "approved" ? "Approved" : "Rejected"}</span> <b>{formatPrice(p.amount)}</b> by {METHODS[p.method] ?? p.method}{p.reference && <> · TID <code>{p.reference}</code></>}</span>
                      <span className="muted small">
                        Sent {when(p.created_at)}{p.decided_at && ` · ${p.status} ${when(p.decided_at)}${p.decided_by ? ` by ${p.decided_by}` : ""}`}
                      </span>
                      {p.note && <span className="small">Note: {p.note}</span>}
                    </div>
                  </li>
                ),
              )}
            </ul>
          )}

          <h2 className="panel-title">Events</h2>
          <ul className="admin-events">
            {data.events.map((e, i) => (
              <li key={i}><b>{e.name}</b> · {formatDate(e.date)} · {e.time} · {e.venue}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
