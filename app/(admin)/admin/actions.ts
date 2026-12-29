"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { SETTINGS_TAG } from "@/lib/settings-cache";
import { redirect } from "next/navigation";
import {
  adminLogin,
  adminLogout,
  changePassword,
  cleanUsername,
  createFirstAdmin,
  getAdmin,
  hashPassword,
  passwordProblem,
  safeNext,
} from "@/lib/admin";
import { db, execute, query } from "@/lib/db";
import { getDesign } from "@/lib/card-designs";
import { isMissingSettings, PAY_FIELDS } from "@/lib/payments";
import { isMissingColumn } from "@/lib/plans";
import { designKey, parseOverride, PRICING_KEY } from "@/lib/catalog";
import { cardKey } from "@/lib/cards";
import { CARD_ROWS } from "@/lib/cards-data";

type Result = { ok: true } | { ok: false; error: string };
export type FormState = { error?: string; ok?: string; values?: Record<string, string> } | null;
const denied = { ok: false as const, error: "Your admin session has ended. Please log in again." };

function refresh(invitationId?: string) {
  revalidatePath("/admin", "layout");
  if (invitationId) revalidatePath(`/dashboard/${invitationId}`);
}

/* ---------- Login ---------- */

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const res = await adminLogin(form.get("username"), form.get("password"));
  if (!res.ok) return { error: res.error, values: { username: String(form.get("username") ?? "").slice(0, 40) } };
  redirect(safeNext(form.get("next")));
}

export async function setupAction(_: FormState, form: FormData): Promise<FormState> {
  const values = { username: String(form.get("username") ?? "").slice(0, 40), name: String(form.get("name") ?? "").slice(0, 80) };
  if (form.get("password") !== form.get("confirm")) return { error: "The two passwords don't match.", values };
  const res = await createFirstAdmin(form.get("key"), form.get("username"), form.get("name"), form.get("password"));
  if (!res.ok) return { error: res.error, values };
  redirect("/admin");
}

export async function logoutAction() {
  await adminLogout();
  redirect("/admin/login");
}

/* ---------- Payments ---------- */

/** Approves a pending payment and marks the invitation paid, together. */
export async function approvePayment(paymentId: string): Promise<Result> {
  const admin = await getAdmin();
  if (!admin) return denied;
  const conn = await db().getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query("SELECT invitation_id FROM payments WHERE id = ? AND status = 'pending' FOR UPDATE", [String(paymentId)]);
    const row = (rows as { invitation_id: string }[])[0];
    if (!row) {
      await conn.rollback();
      return { ok: false, error: "This payment was already handled." };
    }
    await conn.query("UPDATE payments SET status = 'approved', decided_by = ?, decided_at = UTC_TIMESTAMP() WHERE id = ?", [admin.username, String(paymentId)]);
    await conn.query("UPDATE invitations SET paid = 1 WHERE id = ?", [row.invitation_id]);
    try {
      // The card gets the plan the customer paid for (columns from migration 006).
      await conn.query(
        "UPDATE invitations i JOIN payments p ON p.id = ? SET i.plan = p.plan, i.setup_help = p.setup_help WHERE i.id = ?",
        [String(paymentId), row.invitation_id],
      );
    } catch (err) {
      if (!isMissingColumn(err)) throw err;
    }
    await conn.commit();
    refresh(row.invitation_id);
    return { ok: true };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function rejectPayment(paymentId: string, reason: string): Promise<Result> {
  const admin = await getAdmin();
  if (!admin) return denied;
  const note = String(reason ?? "").trim().slice(0, 200) || "We couldn't find this payment.";
  const [row] = await query<{ invitation_id: string }>("SELECT invitation_id FROM payments WHERE id = ? AND status = 'pending'", [String(paymentId)]);
  if (!row) return { ok: false, error: "This payment was already handled." };
  await execute("UPDATE payments SET status = 'rejected', note = ?, decided_by = ?, decided_at = UTC_TIMESTAMP() WHERE id = ? AND status = 'pending'", [
    note,
    admin.username,
    String(paymentId),
  ]);
  refresh(row.invitation_id);
  return { ok: true };
}

/* ---------- Orders ---------- */

/** Records a payment taken some other way (cash, a WhatsApp transfer) and marks the invitation paid. */
export async function markPaid(invitationId: string, method: string, reference: string): Promise<Result> {
  const admin = await getAdmin();
  if (!admin) return denied;
  const [inv] = await query<{ id: string; design_slug: string; paid: number }>("SELECT id, design_slug, paid FROM invitations WHERE id = ?", [String(invitationId)]);
  if (!inv) return { ok: false, error: "Order not found." };
  if (inv.paid) return { ok: false, error: "Already paid." };
  const m = ["bank", "easypaisa", "jazzcash", "cash", "other"].includes(method) ? method : "other";
  const conn = await db().getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      "INSERT INTO payments (id, invitation_id, method, amount, reference, status, decided_by, decided_at) VALUES (?, ?, ?, ?, ?, 'approved', ?, UTC_TIMESTAMP())",
      [randomUUID(), inv.id, m, getDesign(inv.design_slug)?.price ?? 0, String(reference ?? "").trim().slice(0, 100), admin.username],
    );
    // Anything still waiting is settled by this payment.
    await conn.query(
      "UPDATE payments SET status = 'rejected', note = 'Settled by another payment', decided_by = ?, decided_at = UTC_TIMESTAMP() WHERE invitation_id = ? AND status = 'pending'",
      [admin.username, inv.id],
    );
    await conn.query("UPDATE invitations SET paid = 1 WHERE id = ?", [inv.id]);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
  refresh(inv.id);
  return { ok: true };
}

/** Undo a mistaken "paid". Only before the invitation is published. */
export async function markUnpaid(invitationId: string): Promise<Result> {
  const admin = await getAdmin();
  if (!admin) return denied;
  const [inv] = await query<{ status: string }>("SELECT status FROM invitations WHERE id = ?", [String(invitationId)]);
  if (!inv) return { ok: false, error: "Order not found." };
  if (inv.status === "published") return { ok: false, error: "This invitation is already live. Take it offline first." };
  await execute("UPDATE invitations SET paid = 0 WHERE id = ? AND status = 'draft'", [String(invitationId)]);
  await execute(
    "UPDATE payments SET status = 'rejected', note = CONCAT('Reversed by admin. ', note), decided_by = ?, decided_at = UTC_TIMESTAMP() WHERE invitation_id = ? AND status = 'approved'",
    [admin.username, String(invitationId)],
  );
  refresh(String(invitationId));
  return { ok: true };
}

/** Publishes for the customer, or takes a live invitation offline (guest links stop working) without deleting anything. */
export async function setPublished(invitationId: string, live: boolean): Promise<Result> {
  const admin = await getAdmin();
  if (!admin) return denied;
  if (live) {
    const r = await execute("UPDATE invitations SET status = 'published', published_at = COALESCE(published_at, UTC_TIMESTAMP()) WHERE id = ? AND paid = 1", [
      String(invitationId),
    ]);
    if (r.affectedRows !== 1) return { ok: false, error: "Only a paid order can go live." };
  } else {
    await execute("UPDATE invitations SET status = 'draft' WHERE id = ?", [String(invitationId)]);
  }
  refresh(String(invitationId));
  return { ok: true };
}

/* ---------- Payment settings ---------- */

/** Saves the payment details customers see on the Pay step. Empty fields are saved as empty (hidden). */
export async function savePaySettings(input: Record<string, unknown>): Promise<Result> {
  const admin = await getAdmin();
  if (!admin) return denied;
  const values: [string, string][] = [];
  for (const f of PAY_FIELDS) {
    const v = String(input?.[f.key] ?? "").replace(/\s+/g, " ").trim();
    if (v.length > f.max) return { ok: false, error: `${f.label} is too long (max ${f.max} characters).` };
    values.push([f.key, v]);
  }
  const get = (k: string) => values.find(([key]) => key === k)?.[1] ?? "";
  if (get("pay_bank_name") && !get("pay_account_number") && !get("pay_iban")) return { ok: false, error: "Add an account number or IBAN for the bank, or clear the bank name." };
  if ((get("pay_account_number") || get("pay_iban")) && !get("pay_bank_name")) return { ok: false, error: "Add the bank name too." };
  for (const k of ["pay_easypaisa", "pay_jazzcash"]) {
    const n = get(k);
    if (n && !/^[0-9+\-\s]{7,20}$/.test(n)) return { ok: false, error: "Wallet numbers can only have digits, spaces, + and -." };
  }
  try {
    for (const [k, v] of values) {
      await execute("INSERT INTO settings (k, v, updated_by) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v), updated_by = VALUES(updated_by)", [k, v, admin.username]);
    }
  } catch (err) {
    if (isMissingSettings(err)) return { ok: false, error: "The settings table is missing. Run db/migrations/004_settings.sql on the database first." };
    throw err;
  }
  updateTag(SETTINGS_TAG);
  revalidatePath("/admin/settings");
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}

/* ---------- Designs & prices ---------- */

const MAX_PRICE = 1_000_000;

function money(v: unknown, label: string, allowZero = false): number | string {
  const raw = String(v ?? "").replace(/[,\s]/g, "").replace(/^rs\.?/i, "");
  if (raw === "") return allowZero ? 0 : `Write the ${label}.`;
  if (!/^\d+$/.test(raw)) return `The ${label} must be a whole number of rupees.`;
  const n = Number(raw);
  if (n > MAX_PRICE) return `The ${label} looks too high.`;
  if (!allowZero && n < 100) return `The ${label} must be at least Rs 100.`;
  return n;
}

async function saveSetting(k: string, v: string, by: string): Promise<Result> {
  try {
    await execute("INSERT INTO settings (k, v, updated_by) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v), updated_by = VALUES(updated_by)", [k, v, by]);
  } catch (err) {
    if (isMissingSettings(err)) return { ok: false, error: "The settings table is missing. Run db/migrations/004_settings.sql on the database first." };
    throw err;
  }
  // Every public page that shows a price or the design list.
  updateTag(SETTINGS_TAG);
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Price, crossed-out price and visibility of one design. originalPrice 0 (or not higher) = no discount shown. */
export async function saveDesignPrice(slug: string, input: { price: unknown; originalPrice: unknown; hidden: unknown }): Promise<Result> {
  const admin = await getAdmin();
  if (!admin) return denied;
  const design = getDesign(String(slug));
  if (!design) return { ok: false, error: "That design does not exist." };
  const price = money(input.price, "price");
  if (typeof price === "string") return { ok: false, error: price };
  const original = money(input.originalPrice, "original price", true);
  if (typeof original === "string") return { ok: false, error: original };
  if (original !== 0 && original <= price) return { ok: false, error: "The original price must be higher than the price, or empty for no discount." };
  return saveSetting(designKey(design.slug), JSON.stringify({ price, originalPrice: original, hidden: input.hidden === true }), admin.username);
}

/** Back to the price written in the code. */
export async function resetDesignPrice(slug: string): Promise<Result> {
  const admin = await getAdmin();
  if (!admin) return denied;
  const design = getDesign(String(slug));
  if (!design) return { ok: false, error: "That design does not exist." };
  try {
    await execute("DELETE FROM settings WHERE k = ?", [designKey(design.slug)]);
  } catch (err) {
    if (isMissingSettings(err)) return { ok: false, error: "The settings table is missing. Run db/migrations/004_settings.sql on the database first." };
    throw err;
  }
  updateTag(SETTINGS_TAG);
  revalidatePath("/", "layout");
  return { ok: true };
}

/* ---------- Ready-made card collection ---------- */

/** Price, crossed-out price and visibility of one card from the collection. */
export async function saveCardPrice(slug: string, input: { price: unknown; originalPrice: unknown; hidden: unknown }): Promise<Result> {
  const admin = await getAdmin();
  if (!admin) return denied;
  const row = CARD_ROWS.find((r) => r.slug === String(slug));
  if (!row) return { ok: false, error: "That card does not exist." };
  const price = money(input.price, "price");
  if (typeof price === "string") return { ok: false, error: price };
  const original = money(input.originalPrice, "original price", true);
  if (typeof original === "string") return { ok: false, error: original };
  if (original !== 0 && original <= price) return { ok: false, error: "The original price must be higher than the price, or empty for no discount." };
  return saveSetting(cardKey(row.slug), JSON.stringify({ price, originalPrice: original, hidden: input.hidden === true }), admin.username);
}

/** One price (and crossed-out price) for every card of an occasion. Cards keep their shown or hidden state. */
export async function saveCardGroupPrice(group: string, input: { price: unknown; originalPrice: unknown }): Promise<Result> {
  const admin = await getAdmin();
  if (!admin) return denied;
  const rows = CARD_ROWS.filter((r) => r.group === group);
  if (!rows.length) return { ok: false, error: "That occasion does not exist." };
  const price = money(input.price, "price");
  if (typeof price === "string") return { ok: false, error: price };
  const original = money(input.originalPrice, "original price", true);
  if (typeof original === "string") return { ok: false, error: original };
  if (original !== 0 && original <= price) return { ok: false, error: "The original price must be higher than the price, or empty for no discount." };
  try {
    const keys = rows.map((r) => cardKey(r.slug));
    const old = await query<{ k: string; v: string }>(`SELECT k, v FROM settings WHERE k IN (${keys.map(() => "?").join(",")})`, keys);
    const hidden = new Map(old.map((o) => [o.k, parseOverride(o.v).hidden === true]));
    for (const k of keys) {
      const res = await saveSetting(k, JSON.stringify({ price, originalPrice: original, hidden: hidden.get(k) ?? false }), admin.username);
      if (!res.ok) return res;
    }
  } catch (err) {
    if (isMissingSettings(err)) return { ok: false, error: "The settings table is missing. Run db/migrations/004_settings.sql on the database first." };
    throw err;
  }
  return { ok: true };
}

/** Back to the starting price of its occasion, and shown. */
export async function resetCardPrice(slug: string): Promise<Result> {
  const admin = await getAdmin();
  if (!admin) return denied;
  const row = CARD_ROWS.find((r) => r.slug === String(slug));
  if (!row) return { ok: false, error: "That card does not exist." };
  try {
    await execute("DELETE FROM settings WHERE k = ?", [cardKey(row.slug)]);
  } catch (err) {
    if (isMissingSettings(err)) return { ok: false, error: "The settings table is missing. Run db/migrations/004_settings.sql on the database first." };
    throw err;
  }
  updateTag(SETTINGS_TAG);
  revalidatePath("/", "layout");
  return { ok: true };
}

/** The add-ons and the One Function share, used for every design. */
export async function savePlanPricing(input: { guestListExtra: unknown; setupPrice: unknown; oneFunctionPercent: unknown }): Promise<Result> {
  const admin = await getAdmin();
  if (!admin) return denied;
  const guestListExtra = money(input.guestListExtra, "Guest List price", true);
  if (typeof guestListExtra === "string") return { ok: false, error: guestListExtra };
  const setupPrice = money(input.setupPrice, "set-up price", true);
  if (typeof setupPrice === "string") return { ok: false, error: setupPrice };
  const pct = Number(String(input.oneFunctionPercent ?? "").replace("%", "").trim());
  if (!Number.isInteger(pct) || pct < 10 || pct > 100) return { ok: false, error: "One Function must be between 10% and 100% of the design price." };
  return saveSetting(PRICING_KEY, JSON.stringify({ guestListExtra, setupPrice, oneFunctionPercent: pct }), admin.username);
}

/* ---------- Admin accounts ---------- */

export async function changePasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: denied.error };
  if (form.get("next") !== form.get("confirm")) return { error: "The two new passwords don't match." };
  const res = await changePassword(admin, form.get("current"), form.get("next"));
  return res.ok ? { ok: "Password changed. Other devices were logged out." } : { error: res.error };
}

export async function addAdminAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: denied.error };
  const values = { username: String(form.get("username") ?? "").slice(0, 40), name: String(form.get("name") ?? "").slice(0, 80) };
  const username = cleanUsername(form.get("username"));
  if (!username) return { error: "Username: 3–40 letters, numbers, dot, dash or underscore.", values };
  const password = String(form.get("password") ?? "");
  const problem = passwordProblem(password);
  if (problem) return { error: problem, values };
  const [exists] = await query<{ id: string }>("SELECT id FROM admins WHERE username = ?", [username]);
  if (exists) return { error: "That username is taken.", values };
  await execute("INSERT INTO admins (id, username, name, password_hash) VALUES (?, ?, ?, ?)", [
    randomUUID(),
    username,
    String(form.get("name") ?? "").trim().slice(0, 80),
    await hashPassword(password),
  ]);
  revalidatePath("/admin/admins");
  return { ok: `Admin "${username}" added. Share the password with them privately.` };
}

export async function removeAdmin(id: string): Promise<Result> {
  const admin = await getAdmin();
  if (!admin) return denied;
  if (id === admin.id) return { ok: false, error: "You can't remove yourself." };
  const [r] = await query<{ n: number }>("SELECT COUNT(*) AS n FROM admins");
  if (Number(r.n) <= 1) return { ok: false, error: "At least one admin must remain." };
  await execute("DELETE FROM admins WHERE id = ?", [String(id)]);
  revalidatePath("/admin/admins");
  return { ok: true };
}
