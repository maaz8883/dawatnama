"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";
import { execute, query } from "@/lib/db";
import { getDesign } from "@/lib/designs";

type Result = { ok: true } | { ok: false; error: string };
const CUSTOMER_METHODS = ["bank", "easypaisa", "jazzcash"];

/** A customer tells us they've paid. The admin checks it and approves or rejects. */
export async function submitPayment(invitationId: string, method: string, reference: string, payerName: string): Promise<Result> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Please log in again." };
  const [inv] = await query<{ id: string; design_slug: string; paid: number }>(
    "SELECT id, design_slug, paid FROM invitations WHERE id = ? AND user_id = ?",
    [String(invitationId), user.id],
  );
  const design = inv && getDesign(inv.design_slug);
  if (!inv || !design) return { ok: false, error: "Invitation not found." };
  if (inv.paid) return { ok: false, error: "This invitation is already paid." };
  if (!CUSTOMER_METHODS.includes(method)) return { ok: false, error: "Choose how you paid." };
  const ref = String(reference ?? "").trim().slice(0, 100);
  if (ref.length < 4) return { ok: false, error: "Write the transaction ID (TID) from your payment receipt." };
  const name = String(payerName ?? "").replace(/\s+/g, " ").trim().slice(0, 80);

  const [{ n }] = await query<{ n: number }>("SELECT COUNT(*) AS n FROM payments WHERE invitation_id = ? AND status = 'pending'", [inv.id]);
  if (Number(n) > 0) return { ok: false, error: "We're already checking a payment for this invitation." };

  await execute("INSERT INTO payments (id, invitation_id, method, amount, reference, payer_name) VALUES (?, ?, ?, ?, ?, ?)", [
    randomUUID(),
    inv.id,
    method,
    design.price,
    ref,
    name,
  ]);
  revalidatePath(`/dashboard/${inv.id}`);
  return { ok: true };
}
