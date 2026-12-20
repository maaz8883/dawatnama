/** Date and time in Pakistan time, for the admin panel. Accepts DB dates (UTC). */
export function when(d: Date | string | null | undefined, withYear = false) {
  if (!d) return "";
  return new Date(typeof d === "string" ? d.replace(" ", "T") + "Z" : d).toLocaleString("en-PK", {
    timeZone: "Asia/Karachi",
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
    hour: "numeric",
    minute: "2-digit",
  });
}

export type OrderState = "live" | "paid" | "check" | "unpaid";

export function orderState(o: { status: string; paid: number | boolean }, pending: boolean): OrderState {
  if (o.status === "published") return "live";
  if (o.paid) return "paid";
  return pending ? "check" : "unpaid";
}

export const STATE_BADGE: Record<OrderState, [string, string]> = {
  live: ["bg-green-lt", "Live"],
  paid: ["bg-blue-lt", "Paid · not live"],
  check: ["bg-orange-lt", "Check payment"],
  unpaid: ["bg-secondary-lt", "Unpaid"],
};

export const PAY_BADGE: Record<string, [string, string]> = {
  pending: ["bg-orange-lt", "Waiting"],
  approved: ["bg-green-lt", "Approved"],
  rejected: ["bg-red-lt", "Rejected"],
};

/** Escapes % and _ for a LIKE search. */
export function likeTerm(raw: string) {
  return `%${raw.replace(/[\\%_]/g, (c) => "\\" + c)}%`;
}
