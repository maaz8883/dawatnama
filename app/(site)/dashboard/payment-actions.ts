"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";
import { execute, query } from "@/lib/db";
import { getDesign, type Design } from "@/lib/designs";
import { sanitizeInvite } from "@/lib/invite";
import { getPlan, isMissingColumn, planTotal } from "@/lib/plans";

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
const CUSTOMER_METHODS = ["bank", "easypaisa", "jazzcash"];

type PaymentInput = { method: string; reference: string; payerName: string; plan?: string; setup?: boolean };

/** Checks what the customer typed about their payment and stores it for the admin to approve. */
async function recordPayment(inv: { id: string }, design: Design, input: PaymentInput): Promise<Result> {
  if (!CUSTOMER_METHODS.includes(input.method)) return { ok: false, error: "Choose how you paid." };
  const ref = String(input.reference ?? "").trim().slice(0, 100);
  if (ref.length < 4) return { ok: false, error: "Write the transaction ID (TID) from your payment receipt." };
  const name = String(input.payerName ?? "").replace(/\s+/g, " ").trim().slice(0, 80);

  const [{ n }] = await query<{ n: number }>("SELECT COUNT(*) AS n FROM payments WHERE invitation_id = ? AND status = 'pending'", [inv.id]);
  if (Number(n) > 0) return { ok: false, error: "We're already checking a payment for this invitation." };

  const plan = getPlan(design, input.plan);
  const setup = Boolean(input.setup);
  const amount = planTotal(design, plan.id, setup);
  const id = randomUUID();
  try {
    await execute("INSERT INTO payments (id, invitation_id, method, amount, reference, payer_name, plan, setup_help) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [
      id,
      inv.id,
      input.method,
      amount,
      ref,
      name,
      plan.id,
      setup ? 1 : 0,
    ]);
  } catch (err) {
    // The plan columns arrive with migration 006; until it runs, record the payment without them.
    if (!isMissingColumn(err)) throw err;
    await execute("INSERT INTO payments (id, invitation_id, method, amount, reference, payer_name) VALUES (?, ?, ?, ?, ?, ?)", [
      id,
      inv.id,
      input.method,
      amount,
      ref,
      name,
    ]);
  }
  revalidatePath(`/dashboard/${inv.id}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

/** A customer tells us they've paid for a card that is already in their account. */
export async function submitPayment(invitationId: string, method: string, reference: string, payerName: string, plan?: string, setup?: boolean): Promise<Result> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Please log in again." };
  const [inv] = await query<{ id: string; design_slug: string; paid: number }>(
    "SELECT id, design_slug, paid FROM invitations WHERE id = ? AND user_id = ?",
    [String(invitationId), user.id],
  );
  const design = inv && getDesign(inv.design_slug);
  if (!inv || !design) return { ok: false, error: "Invitation not found." };
  if (inv.paid) return { ok: false, error: "This invitation is already paid." };
  return recordPayment(inv, design, { method, reference, payerName, plan, setup });
}

/**
 * The buy page: pays for a design. Uses the card named by `invitationId`, or the customer's latest unpaid
 * card of this design, or saves a new one from what they typed in the editor (or the design's sample).
 */
export async function buyDesign(
  slug: string,
  input: PaymentInput & { invitationId?: string; draft?: unknown },
): Promise<Result<{ id: string }>> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Please log in to finish your order." };
  const design = getDesign(String(slug));
  if (!design) return { ok: false, error: "That design no longer exists." };

  let inv: { id: string; paid: number } | undefined;
  if (input.invitationId) {
    [inv] = await query<{ id: string; paid: number }>("SELECT id, paid FROM invitations WHERE id = ? AND user_id = ? AND design_slug = ?", [
      String(input.invitationId),
      user.id,
      design.slug,
    ]);
    if (!inv) return { ok: false, error: "Invitation not found." };
    if (inv.paid) return { ok: false, error: "This invitation is already paid." };
  } else {
    [inv] = await query<{ id: string; paid: number }>(
      "SELECT id, paid FROM invitations WHERE user_id = ? AND design_slug = ? AND paid = 0 ORDER BY updated_at DESC LIMIT 1",
      [user.id, design.slug],
    );
  }

  if (!inv) {
    const id = randomUUID();
    await execute("INSERT INTO invitations (id, user_id, design_slug, code, data) VALUES (?, ?, ?, ?, ?)", [
      id,
      user.id,
      design.slug,
      randomBytes(5).toString("hex"),
      JSON.stringify(sanitizeInvite(input.draft ?? design.sample, design)),
    ]);
    inv = { id, paid: 0 };
  } else if (input.draft && !input.invitationId) {
    // Keep what they just typed in the editor.
    await execute("UPDATE invitations SET data = ? WHERE id = ? AND user_id = ?", [JSON.stringify(sanitizeInvite(input.draft, design)), inv.id, user.id]);
  }

  const res = await recordPayment(inv, design, input);
  return res.ok ? { ok: true, id: inv.id } : res;
}
