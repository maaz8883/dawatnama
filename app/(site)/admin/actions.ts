"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getAdmin } from "@/lib/admin";
import { db, query } from "@/lib/db";
import { getDesign } from "@/lib/designs";

type Result = { ok: true } | { ok: false; error: string };
const denied = { ok: false as const, error: "Admins only." };

function refresh(invitationId: string) {
  revalidatePath("/admin");
  revalidatePath(`/admin/orders/${invitationId}`);
  revalidatePath(`/dashboard/${invitationId}`);
}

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
    await conn.query("UPDATE payments SET status = 'approved', decided_by = ?, decided_at = UTC_TIMESTAMP() WHERE id = ?", [admin.email, String(paymentId)]);
    await conn.query("UPDATE invitations SET paid = 1 WHERE id = ?", [row.invitation_id]);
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
  await query("UPDATE payments SET status = 'rejected', note = ?, decided_by = ?, decided_at = UTC_TIMESTAMP() WHERE id = ? AND status = 'pending'", [
    note,
    admin.email,
    String(paymentId),
  ]);
  refresh(row.invitation_id);
  return { ok: true };
}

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
      [randomUUID(), inv.id, m, getDesign(inv.design_slug)?.price ?? 0, String(reference ?? "").trim().slice(0, 100), admin.email],
    );
    // Anything still waiting is settled by this payment.
    await conn.query("UPDATE payments SET status = 'rejected', note = 'Settled by another payment', decided_by = ?, decided_at = UTC_TIMESTAMP() WHERE invitation_id = ? AND status = 'pending'", [admin.email, inv.id]);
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
  if (inv.status === "published") return { ok: false, error: "This invitation is already live. Unpublish it first." };
  await query("UPDATE invitations SET paid = 0 WHERE id = ? AND status = 'draft'", [String(invitationId)]);
  await query("UPDATE payments SET status = 'rejected', note = CONCAT('Reversed by admin. ', note), decided_by = ?, decided_at = UTC_TIMESTAMP() WHERE invitation_id = ? AND status = 'approved'", [admin.email, String(invitationId)]);
  refresh(String(invitationId));
  return { ok: true };
}

/** Takes a live invitation offline (guest links stop working) without deleting anything. */
export async function setPublished(invitationId: string, live: boolean): Promise<Result> {
  const admin = await getAdmin();
  if (!admin) return denied;
  if (live) {
    await query("UPDATE invitations SET status = 'published', published_at = COALESCE(published_at, UTC_TIMESTAMP()) WHERE id = ? AND paid = 1", [String(invitationId)]);
  } else {
    await query("UPDATE invitations SET status = 'draft' WHERE id = ?", [String(invitationId)]);
  }
  refresh(String(invitationId));
  return { ok: true };
}
