import "server-only";
import { query } from "@/lib/db";
import { getDesign } from "@/lib/card-designs";
import { isMissingPayments } from "@/lib/payments";

/** Pakistan time is UTC+5 all year (no daylight saving), so a day starts at 19:00 UTC. */
const PK = "INTERVAL 5 HOUR";

export type DayPoint = { day: string; value: number };

/** The last `days` calendar days in Pakistan time, oldest first, as YYYY-MM-DD. */
function lastDays(days: number) {
  const out: string[] = [];
  const now = new Date(Date.now() + 5 * 3600 * 1000);
  for (let i = days - 1; i >= 0; i--) out.push(new Date(now.getTime() - i * 86400 * 1000).toISOString().slice(0, 10));
  return out;
}

function fill(days: string[], rows: { d: string | Date; v: number }[]): DayPoint[] {
  const map = new Map(rows.map((r) => [typeof r.d === "string" ? r.d.slice(0, 10) : r.d.toISOString().slice(0, 10), Number(r.v)]));
  return days.map((day) => ({ day, value: map.get(day) ?? 0 }));
}

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (isMissingPayments(err)) return fallback;
    throw err;
  }
}

export function change(now: number, before: number): number | null {
  if (before === 0) return now === 0 ? 0 : null;
  return Math.round(((now - before) / before) * 100);
}

export async function loadDashboardStats() {
  const days30 = lastDays(30);
  const days14 = days30.slice(-14);

  const [totals] = await query<{ total: number; paid: number; live: number; today: number; week: number; prev_week: number }>(
    `SELECT COUNT(*) AS total, COALESCE(SUM(paid), 0) AS paid, COALESCE(SUM(status = 'published'), 0) AS live,
            COALESCE(SUM(DATE(created_at + ${PK}) = DATE(UTC_TIMESTAMP() + ${PK})), 0) AS today,
            COALESCE(SUM(created_at >= UTC_TIMESTAMP() - INTERVAL 7 DAY), 0) AS week,
            COALESCE(SUM(created_at < UTC_TIMESTAMP() - INTERVAL 7 DAY AND created_at >= UTC_TIMESTAMP() - INTERVAL 14 DAY), 0) AS prev_week
     FROM invitations`,
  );
  const [customers] = await query<{ n: number; week: number }>(
    "SELECT COUNT(*) AS n, COALESCE(SUM(created_at >= UTC_TIMESTAMP() - INTERVAL 7 DAY), 0) AS week FROM users",
  );
  const orderDays = await query<{ d: string; v: number }>(
    `SELECT DATE_FORMAT(created_at + ${PK}, '%Y-%m-%d') AS d, COUNT(*) AS v FROM invitations
     WHERE created_at >= UTC_TIMESTAMP() - INTERVAL 15 DAY GROUP BY d`,
  );
  const designRows = await query<{ design_slug: string; n: number; paid: number }>(
    "SELECT design_slug, COUNT(*) AS n, COALESCE(SUM(paid), 0) AS paid FROM invitations GROUP BY design_slug ORDER BY n DESC LIMIT 6",
  );

  const revenueDays = await safe(
    () =>
      query<{ d: string; v: number }>(
        `SELECT DATE_FORMAT(decided_at + ${PK}, '%Y-%m-%d') AS d, SUM(amount) AS v FROM payments
         WHERE status = 'approved' AND decided_at >= UTC_TIMESTAMP() - INTERVAL 31 DAY GROUP BY d`,
      ),
    null,
  );
  type Money = { all_time: number; month: number; prev_month: number; today: number; pending: number };
  const [money] = await safe<(Money | null)[]>(
    () =>
      query<Money>(
        `SELECT COALESCE(SUM(CASE WHEN status = 'approved' THEN amount END), 0) AS all_time,
                COALESCE(SUM(CASE WHEN status = 'approved' AND DATE_FORMAT(decided_at + ${PK}, '%Y-%m') = DATE_FORMAT(UTC_TIMESTAMP() + ${PK}, '%Y-%m') THEN amount END), 0) AS month,
                COALESCE(SUM(CASE WHEN status = 'approved' AND DATE_FORMAT(decided_at + ${PK}, '%Y-%m') = DATE_FORMAT(UTC_TIMESTAMP() + ${PK} - INTERVAL 1 MONTH, '%Y-%m') THEN amount END), 0) AS prev_month,
                COALESCE(SUM(CASE WHEN status = 'approved' AND DATE(decided_at + ${PK}) = DATE(UTC_TIMESTAMP() + ${PK}) THEN amount END), 0) AS today,
                COALESCE(SUM(status = 'pending'), 0) AS pending
         FROM payments`,
      ),
    [null],
  );

  const pipeline = await safe(
    () =>
      query<{ unpaid: number; check_pay: number; paid: number; live: number }>(
        `SELECT COALESCE(SUM(i.paid = 0 AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.invitation_id = i.id AND p.status = 'pending')), 0) AS unpaid,
                COALESCE(SUM(i.paid = 0 AND EXISTS (SELECT 1 FROM payments p WHERE p.invitation_id = i.id AND p.status = 'pending')), 0) AS check_pay,
                COALESCE(SUM(i.paid = 1 AND i.status = 'draft'), 0) AS paid,
                COALESCE(SUM(i.status = 'published'), 0) AS live
         FROM invitations i`,
      ).then((r) => r[0]),
    null,
  );

  const total = Number(totals.total);
  return {
    paymentsReady: money !== null,
    orders: {
      total,
      today: Number(totals.today),
      week: Number(totals.week),
      change: change(Number(totals.week), Number(totals.prev_week)),
      paid: Number(totals.paid),
      live: Number(totals.live),
      conversion: total ? Math.round((Number(totals.paid) / total) * 100) : 0,
      daily: fill(days14, orderDays),
    },
    customers: { total: Number(customers.n), week: Number(customers.week) },
    revenue: {
      all: Number(money?.all_time ?? 0),
      month: Number(money?.month ?? 0),
      prevMonth: Number(money?.prev_month ?? 0),
      change: change(Number(money?.month ?? 0), Number(money?.prev_month ?? 0)),
      today: Number(money?.today ?? 0),
      daily30: fill(days30, revenueDays ?? []),
    },
    pendingPayments: Number(money?.pending ?? 0),
    pipeline: pipeline
      ? [
          { key: "unpaid", label: "Unpaid", n: Number(pipeline.unpaid) },
          { key: "check", label: "Payment to check", n: Number(pipeline.check_pay) },
          { key: "paid", label: "Paid · not live", n: Number(pipeline.paid) },
          { key: "live", label: "Live", n: Number(pipeline.live) },
        ]
      : null,
    designs: designRows.map((d) => ({ slug: d.design_slug, name: getDesign(d.design_slug)?.name ?? d.design_slug, n: Number(d.n), paid: Number(d.paid) })),
  };
}

export type Activity = { kind: "order" | "payment" | "approved" | "rejected" | "live"; at: Date; inv_id: string; code: string; design_slug: string; data: string; email: string; amount?: number; by?: string | null };

/** The latest things that happened, newest first. */
export async function loadActivity(limit = 10): Promise<Activity[]> {
  const base = "i.id AS inv_id, i.code, i.design_slug, i.data, u.email";
  const join = "JOIN users u ON u.id = i.user_id";
  const [orders, live] = await Promise.all([
    query<Activity>(`SELECT 'order' AS kind, i.created_at AS at, ${base} FROM invitations i ${join} ORDER BY i.created_at DESC LIMIT ${limit}`),
    query<Activity>(`SELECT 'live' AS kind, i.published_at AS at, ${base} FROM invitations i ${join} WHERE i.published_at IS NOT NULL ORDER BY i.published_at DESC LIMIT ${limit}`),
  ]);
  const pays = await safe(
    () =>
      Promise.all([
        query<Activity>(`SELECT 'payment' AS kind, p.created_at AS at, p.amount, ${base} FROM payments p JOIN invitations i ON i.id = p.invitation_id ${join} WHERE p.reference <> '' OR p.status = 'pending' ORDER BY p.created_at DESC LIMIT ${limit}`),
        query<Activity>(`SELECT p.status AS kind, p.decided_at AS at, p.amount, p.decided_by AS \`by\`, ${base} FROM payments p JOIN invitations i ON i.id = p.invitation_id ${join} WHERE p.decided_at IS NOT NULL ORDER BY p.decided_at DESC LIMIT ${limit}`),
      ]).then(([a, b]) => [...a, ...b]),
    [] as Activity[],
  );
  const time = (d: Date | string) => new Date(typeof d === "string" ? d.replace(" ", "T") + "Z" : d).getTime();
  return [...orders, ...live, ...pays].sort((a, b) => time(b.at) - time(a.at)).slice(0, limit);
}
