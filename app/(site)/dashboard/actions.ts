"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";
import { execute, query } from "@/lib/db";
import { findSaleDesign } from "@/lib/catalog";
import { getDesign } from "@/lib/card-designs";
import { parseInviteData, sanitizeInvite } from "@/lib/invite";
import { isMissingColumn } from "@/lib/plans";

// Every query below is limited to the logged-in customer's own rows (user_id = ?).
// Customers can never change `paid`; only the business can, from phpMyAdmin.

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
const loggedOut = { ok: false as const, error: "Please log in again." };

export async function createInvitation(designSlug: string, raw: unknown): Promise<Result<{ id: string }>> {
  const user = await getUser();
  if (!user) return loggedOut;
  const design = await findSaleDesign(String(designSlug));
  if (!design) return { ok: false, error: "This design is not available right now." };
  const id = randomUUID();
  const data = JSON.stringify(sanitizeInvite(raw, design));
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await execute("INSERT INTO invitations (id, user_id, design_slug, code, data) VALUES (?, ?, ?, ?, ?)", [
        id,
        user.id,
        design.slug,
        randomBytes(5).toString("hex"),
        data,
      ]);
      revalidatePath("/dashboard");
      return { ok: true, id };
    } catch (err) {
      // A duplicate link code is astronomically unlikely; try again with a new one.
      if ((err as { code?: string }).code !== "ER_DUP_ENTRY") break;
    }
  }
  return { ok: false, error: "Could not save your invitation. Please try again." };
}

export async function saveInvitation(id: string, raw: unknown): Promise<Result> {
  const user = await getUser();
  if (!user) return loggedOut;
  const [row] = await query<{ design_slug: string; status: string }>("SELECT design_slug, status FROM invitations WHERE id = ? AND user_id = ?", [
    String(id),
    user.id,
  ]);
  const design = row && getDesign(row.design_slug);
  if (!design) return { ok: false, error: "Invitation not found." };
  const data = sanitizeInvite(raw, design);
  // A published One Function card stays at one function (publishing already checks this; editing must too).
  if (row.status === "published" && data.events.length > 1) {
    try {
      const [p] = await query<{ plan: string | null }>("SELECT plan FROM invitations WHERE id = ?", [String(id)]);
      if (p?.plan === "one") return { ok: false, error: "Your One Function plan covers one event. Keep one event, or message us to upgrade." };
    } catch (err) {
      if (!isMissingColumn(err)) throw err;
    }
  }
  await execute("UPDATE invitations SET data = ? WHERE id = ? AND user_id = ?", [
    JSON.stringify(data),
    String(id),
    user.id,
  ]);
  revalidatePath(`/dashboard/${id}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function publishInvitation(id: string): Promise<Result> {
  const user = await getUser();
  if (!user) return loggedOut;
  try {
    const [p] = await query<{ plan: string | null; data: string }>("SELECT plan, data FROM invitations WHERE id = ? AND user_id = ?", [String(id), user.id]);
    if (p?.plan === "one" && parseInviteData(p.data).events.length > 1)
      return { ok: false, error: "Your One Function plan covers one event. Remove the others, save, then publish." };
  } catch (err) {
    if (!isMissingColumn(err)) throw err;
  }
  const res = await execute(
    "UPDATE invitations SET status = 'published', published_at = UTC_TIMESTAMP() WHERE id = ? AND user_id = ? AND paid = 1 AND status = 'draft'",
    [String(id), user.id],
  );
  if (res.affectedRows !== 1) {
    const [row] = await query<{ paid: number; status: string }>("SELECT paid, status FROM invitations WHERE id = ? AND user_id = ?", [
      String(id),
      user.id,
    ]);
    if (!row) return { ok: false, error: "Invitation not found." };
    if (!row.paid) return { ok: false, error: "We haven't confirmed your payment yet." };
  }
  revalidatePath(`/dashboard/${id}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteInvitation(id: string): Promise<Result> {
  const user = await getUser();
  if (!user) return loggedOut;
  const res = await execute("DELETE FROM invitations WHERE id = ? AND user_id = ? AND paid = 0 AND status = 'draft'", [
    String(id),
    user.id,
  ]);
  if (res.affectedRows !== 1) return { ok: false, error: "Only unpaid drafts can be deleted." };
  revalidatePath("/dashboard");
  return { ok: true };
}
