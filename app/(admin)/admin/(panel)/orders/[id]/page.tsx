import {
  IconArrowLeft,
  IconCalendarEvent,
  IconCheck,
  IconCreditCard,
  IconMail,
  IconMapPin,
  IconReceipt,
  IconUsers,
  IconWorld,
} from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdminPage, { Empty } from "@/components/admin/AdminPage";
import Avatar from "@/components/admin/Avatar";
import OrderActions from "@/components/admin/OrderActions";
import PaymentButtons from "@/components/admin/PaymentButtons";
import { requireAdmin } from "@/lib/admin";
import { orderTitle, planLabel } from "@/lib/admin-data";
import { orderState, PAY_BADGE, STATE_BADGE, when } from "@/lib/admin-format";
import { query } from "@/lib/db";
import { getDesign } from "@/lib/card-designs";
import { formatDate } from "@/lib/designs";
import { isMissingTable } from "@/lib/guest-data";
import { parseInviteData } from "@/lib/invite";
import { isMissingPayments, METHODS } from "@/lib/payments";
import { isMissingColumn } from "@/lib/plans";
import ReceiptLinks from "@/components/admin/ReceiptLinks";
import { formatPrice } from "@/lib/site";

export const metadata: Metadata = { title: "Order" };

type Pay = { id: string; method: string; amount: number; reference: string; payer_name: string; status: string; note: string; decided_by: string | null; decided_at: Date | null; created_at: Date; plan?: string | null; setup_help?: number; phone?: string; has_receipt?: number };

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

  let payments: Pay[] = [];
  try {
    const cols = "id, method, amount, reference, payer_name, status, note, decided_by, decided_at, created_at";
    const sql = (extra: string) => `SELECT ${cols}${extra} FROM payments WHERE invitation_id = ? ORDER BY created_at DESC`;
    payments = await query<Pay>(sql(", plan, setup_help, phone, (receipt IS NOT NULL) AS has_receipt"), [o.id])
      .catch((err) => {
        if (isMissingColumn(err)) return query<Pay>(sql(", plan, setup_help"), [o.id]);
        throw err;
      })
      .catch((err) => {
        if (isMissingColumn(err)) return query<Pay>(sql(""), [o.id]);
        throw err;
      });
  } catch (err) {
    if (!isMissingPayments(err)) throw err;
  }
  const lastPlan = payments.find((p) => p.status === "approved" && p.plan) ?? payments.find((p) => p.plan);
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
  const firstSent = [...payments].reverse().find((p) => p.reference || p.status === "pending");
  const approved = payments.find((p) => p.status === "approved");
  const steps = [
    { label: "Order created", at: o.created_at, done: true, icon: <IconReceipt size={16} /> },
    { label: "Payment sent", at: firstSent?.created_at ?? null, done: Boolean(firstSent) || Boolean(o.paid), icon: <IconCreditCard size={16} /> },
    { label: "Paid", at: approved?.decided_at ?? null, done: Boolean(o.paid), icon: <IconCheck size={16} /> },
    { label: "Live", at: o.published_at, done: live, icon: <IconWorld size={16} /> },
  ];
  const current = steps.findIndex((s) => !s.done);

  return (
    <AdminPage
      pretitle={<Link href="/admin/orders" className="text-reset"><IconArrowLeft size={14} /> All orders</Link>}
      title={<>{orderTitle(o)} <span className={`badge badge-dot-status ${cls} ms-2 align-middle`}>{label}</span></>}
      icon={<IconReceipt size={24} />}
      description={<>{design.name} · {design.tier} · <b>{formatPrice(design.price)}</b>{lastPlan && <> · plan <b>{planLabel(lastPlan)}</b></>} · code <code>{o.code}</code></>}
      actions={
        <a className="btn btn-outline-primary" href={`mailto:${o.email}?subject=${encodeURIComponent(`Your DawatBhejo order ${o.code}`)}`}>
          <IconMail size={16} className="me-1" /> Email customer
        </a>
      }
    >
      <div className="card mb-3">
        <div className="card-body">
          <ol className="order-steps">
            {steps.map((s, i) => (
              <li key={s.label} className={s.done ? "done" : i === current ? "current" : ""}>
                <span className="order-step-dot">{s.done ? <IconCheck size={16} /> : s.icon}</span>
                <span className="order-step-label">{s.label}</span>
                <span className="order-step-at">{s.at ? when(s.at) : i === current ? "Next step" : "—"}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="row row-cards">
        <div className="col-lg-8">
          <div className="row row-cards">
            <div className="col-12">
              <div className="card">
                <div className="card-body">
                  <div className="order-customer">
                    <Avatar name={o.email} size="md" />
                    <div className="overflow-hidden">
                      <div className="kpi-label">Customer</div>
                      <Link href={`/admin/customers?q=${encodeURIComponent(o.email)}`} className="fw-semibold text-break-all">{o.email}</Link>
                    </div>
                  </div>
                  <div className="order-facts">
                    <div><span>Created</span><b>{when(o.created_at, true)}</b></div>
                    <div><span>Live since</span><b>{live ? (o.published_at ? when(o.published_at, true) : "Yes") : "Not live"}</b></div>
                    <div><span><IconUsers size={14} /> Guests</span><b>{guests}</b></div>
                    <div><span>Replies</span><b>{replies.n} <small className="text-secondary fw-normal">· {replies.coming} coming · {replies.declined} can&apos;t</small></b></div>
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
                  <Empty icon={<IconCreditCard size={26} />} title="No payments yet" text="When the customer pays and sends the transaction ID, it shows here." />
                ) : (
                  <div className="list-group list-group-flush">
                    {payments.map((p) => {
                      const [pc, pl] = PAY_BADGE[p.status] ?? ["bg-secondary-lt", p.status];
                      return (
                        <div key={p.id} className="list-group-item pay-item">
                          <div className="d-flex flex-wrap align-items-center gap-3">
                            <span className={`pay-method m-${p.method}`}>{(METHODS[p.method] ?? p.method).slice(0, 2)}</span>
                            <div className="flex-grow-1">
                              <div className="d-flex flex-wrap align-items-center gap-2">
                                <b className="fs-3">{formatPrice(p.amount)}</b>
                                <span className={`badge badge-dot-status ${pc}`}>{pl}</span>
                              </div>
                              <div className="text-secondary small">
                                {METHODS[p.method] ?? p.method}{p.reference && <> · TID <code>{p.reference}</code></>}{p.payer_name && ` · from ${p.payer_name}`}{planLabel(p) && ` · ${planLabel(p)}`} · sent {when(p.created_at)}
                              </div>
                              <ReceiptLinks id={p.id} phone={p.phone} hasReceipt={p.has_receipt} />
                              {p.decided_at && <div className="text-secondary small">{p.status === "approved" ? "Approved" : "Rejected"} {when(p.decided_at)}{p.decided_by && ` by ${p.decided_by}`}</div>}
                              {p.note && <div className="small mt-1 pay-note">{p.note}</div>}
                            </div>
                            {p.status === "pending" && <PaymentButtons id={p.id} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="col-12">
              <div className="card">
                <div className="card-header"><h3 className="card-title">Events</h3></div>
                <div className="card-body">
                  <div className="event-cards">
                    {data.events.map((e, i) => (
                      <div key={i} className="event-card">
                        <div className="event-card-name">{e.name}</div>
                        <div className="small"><IconCalendarEvent size={14} /> {formatDate(e.date)} · {e.time}</div>
                        <div className="small text-secondary"><IconMapPin size={14} /> {e.venue}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card order-preview-card">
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
              <p className="text-secondary small mt-3 mb-0 text-center">Exactly what guests see. Tap the seal to open it.</p>
            </div>
          </div>
        </div>
      </div>
    </AdminPage>
  );
}
