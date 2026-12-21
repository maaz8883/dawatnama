"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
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
import { getDesign } from "@/lib/designs";
import { isMissingSettings, PAY_FIELDS } from "@/lib/payments";
import { isMissingColumn } from "@/lib/plans";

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
  revalidatePath("/admin/settings");
  revalidatePath("/dashboard", "layout");
  return { ok: true };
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
