import "server-only";
import { query } from "@/lib/db";
import { getDesign } from "@/lib/designs";
import { coupleTitle, parseInviteData } from "@/lib/invite";
import { isMissingPayments } from "@/lib/payments";

/** A readable name for an order: the couple / birthday child, or its code. */
export function orderTitle(o: { design_slug: string; data: string; code: string }) {
  const d = getDesign(o.design_slug);
  return d ? coupleTitle(parseInviteData(o.data), d.category === "birthday") : o.code;
}

export type PaymentRow = {
  id: string;
  method: string;
  amount: number;
  reference: string;
  payer_name: string;
  status: string;
  note: string;
  decided_by: string | null;
  decided_at: Date | null;
  created_at: Date;
  inv_id: string;
  code: string;
  design_slug: string;
  data: string;
  email: string;
};

/** Payments with their order and customer. Returns null when the payments table is missing. */
export async function loadPayments(status: "pending" | "approved" | "rejected" | "all", limit = 200): Promise<PaymentRow[] | null> {
  try {
    return await query<PaymentRow>(
      `SELECT p.id, p.method, p.amount, p.reference, p.payer_name, p.status, p.note, p.decided_by, p.decided_at, p.created_at,
              i.id AS inv_id, i.code, i.design_slug, i.data, u.email
       FROM payments p JOIN invitations i ON i.id = p.invitation_id JOIN users u ON u.id = i.user_id
       ${status === "all" ? "" : "WHERE p.status = ?"}
       ORDER BY ${status === "pending" ? "p.created_at" : "p.created_at DESC"} LIMIT ${Number(limit)}`,
      status === "all" ? [] : [status],
    );
  } catch (err) {
    if (isMissingPayments(err)) return null;
    throw err;
  }
}

export async function loadRevenue() {
  try {
    const [r] = await query<{ all_time: number; month: number; today: number }>(
      `SELECT COALESCE(SUM(amount), 0) AS all_time,
              COALESCE(SUM(CASE WHEN decided_at >= DATE_FORMAT(UTC_TIMESTAMP(), '%Y-%m-01') THEN amount END), 0) AS month,
              COALESCE(SUM(CASE WHEN decided_at >= UTC_DATE() THEN amount END), 0) AS today
       FROM payments WHERE status = 'approved'`,
    );
    return { all: Number(r.all_time), month: Number(r.month), today: Number(r.today) };
  } catch (err) {
    if (isMissingPayments(err)) return null;
    throw err;
  }
}
