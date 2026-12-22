"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getUser, normaliseEmail, startSession } from "@/lib/auth";
import { execute, query } from "@/lib/db";
import { findDesign, findSaleDesign, getPricing } from "@/lib/catalog";
import type { Design } from "@/lib/designs";
import { sanitizeInvite } from "@/lib/invite";
import { getPlan, isMissingColumn, planTotal } from "@/lib/plans";

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
const CUSTOMER_METHODS = ["bank", "easypaisa", "jazzcash"];

type Receipt = { bytes: Buffer; type: string };
type PaymentInput = {
  method: string;
  reference: string;
  payerName: string;
  plan?: string;
  setup?: boolean;
  phone?: string;
  receipt?: Receipt | null;
};

const MAX_RECEIPT = 3 * 1024 * 1024;

/** Pakistani numbers to international digits: 0300 1234567 → 923001234567. */
function cleanPhone(v: string) {
  let d = String(v ?? "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = "92" + d.slice(1);
  if (d.length === 10 && d.startsWith("3")) d = "92" + d;
  return d.length >= 10 && d.length <= 15 ? d : "";
}

/** Reads the file's first bytes, not its name or the browser's word for it: only pictures and PDFs are kept. */
function receiptType(b: Buffer) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 4).toString("hex") === "89504e47") return "image/png";
  if (b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "image/webp";
  if (b.subarray(0, 5).toString() === "%PDF-") return "application/pdf";
  return null;
}

async function readReceipt(file: FormDataEntryValue | null): Promise<Result<{ receipt: Receipt | null }>> {
  if (!file || typeof file === "string" || file.size === 0) return { ok: true, receipt: null };
  if (file.size > MAX_RECEIPT) return { ok: false, error: "That file is too big. Send a screenshot under 3 MB." };
  const bytes = Buffer.from(await file.arrayBuffer());
  const type = receiptType(bytes);
  if (!type) return { ok: false, error: "Send the receipt as a picture (JPG, PNG) or a PDF." };
  return { ok: true, receipt: { bytes, type } };
}

/** Checks what the customer sent about their payment and stores it for the admin to approve. */
async function recordPayment(inv: { id: string }, design: Design, input: PaymentInput): Promise<Result> {
  if (!CUSTOMER_METHODS.includes(input.method)) return { ok: false, error: "Choose how you paid." };
  const ref = String(input.reference ?? "").trim().slice(0, 100);
  const receipt = input.receipt ?? null;
  if (!receipt && ref.length < 4) return { ok: false, error: "Attach the payment screenshot, or write the transaction ID (TID)." };
  const name = String(input.payerName ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
  const phone = cleanPhone(input.phone ?? "");

  const [{ n }] = await query<{ n: number }>("SELECT COUNT(*) AS n FROM payments WHERE invitation_id = ? AND status = 'pending'", [inv.id]);
  if (Number(n) > 0) return { ok: false, error: "We're already checking a payment for this invitation." };

  // Prices come from the admin's current settings, never from the browser.
  const pricing = await getPricing();
  const plan = getPlan(design, input.plan, pricing);
  const setup = Boolean(input.setup);
  const amount = planTotal(design, plan.id, setup, pricing);
  const id = randomUUID();
  const base = [id, inv.id, input.method, amount, ref, name];
  try {
    await execute(
      "INSERT INTO payments (id, invitation_id, method, amount, reference, payer_name, plan, setup_help, phone, receipt, receipt_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [...base, plan.id, setup ? 1 : 0, phone, receipt?.bytes ?? null, receipt?.type ?? null],
    );
  } catch (err) {
    if (!isMissingColumn(err)) throw err;
    // Older database (before migrations 006/007): the receipt can't be kept, so the TID is needed.
    if (ref.length < 4) return { ok: false, error: "Screenshot upload is not switched on yet. Please write the transaction ID (TID)." };
    try {
      await execute("INSERT INTO payments (id, invitation_id, method, amount, reference, payer_name, plan, setup_help) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [
        ...base,
        plan.id,
        setup ? 1 : 0,
      ]);
    } catch (err2) {
      if (!isMissingColumn(err2)) throw err2;
      await execute("INSERT INTO payments (id, invitation_id, method, amount, reference, payer_name) VALUES (?, ?, ?, ?, ?, ?)", base);
    }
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
  const design = inv ? await findDesign(inv.design_slug) : undefined;
  if (!inv || !design) return { ok: false, error: "Invitation not found." };
  if (inv.paid) return { ok: false, error: "This invitation is already paid." };
  return recordPayment(inv, design, { method, reference, payerName, plan, setup });
}

/**
 * The buy page's last step. No separate login: a new email gets an account and is logged in on the spot.
 * An email that already has an account gets the order added to it, but this browser is not logged in
 * (that needs the emailed code), so nobody can open someone else's account by typing their email.
 */
export async function checkout(form: FormData): Promise<Result<{ id: string; signedIn: boolean; email: string }>> {
  const design = await findSaleDesign(String(form.get("slug") ?? ""));
  if (!design) return { ok: false, error: "This design is not available right now. Message us on WhatsApp." };

  const name = String(form.get("name") ?? "").replace(/\s+/g, " ").trim();
  if (name.length < 2) return { ok: false, error: "Write your name." };
  const phone = cleanPhone(String(form.get("phone") ?? ""));
  if (!phone) return { ok: false, error: "Write your WhatsApp number, e.g. 0300 1234567." };
  const read = await readReceipt(form.get("receipt"));
  if (!read.ok) return read;

  let user = await getUser();
  let signedIn = Boolean(user);
  if (!user) {
    const email = normaliseEmail(String(form.get("email") ?? ""));
    if (!email) return { ok: false, error: "Write a valid email address." };
    const created = await execute("INSERT IGNORE INTO users (id, email) VALUES (?, ?)", [randomUUID(), email]);
    const [row] = await query<{ id: string }>("SELECT id FROM users WHERE email = ?", [email]);
    user = { id: row.id, email };
    if (created.affectedRows === 1) {
      await startSession(row.id);
      signedIn = true;
    }
  }

  let draft: unknown = undefined;
  try {
    const raw = String(form.get("draft") ?? "");
    if (raw) draft = JSON.parse(raw);
  } catch {}

  const invitationId = signedIn ? String(form.get("inv") ?? "") : "";
  let inv: { id: string; paid: number } | undefined;
  if (invitationId) {
    [inv] = await query<{ id: string; paid: number }>("SELECT id, paid FROM invitations WHERE id = ? AND user_id = ? AND design_slug = ?", [
      invitationId,
      user.id,
      design.slug,
    ]);
    if (!inv) return { ok: false, error: "Invitation not found." };
    if (inv.paid) return { ok: false, error: "This invitation is already paid." };
  } else if (signedIn) {
    // Reuse their latest unpaid card of this design, unless a payment for it is already waiting.
    [inv] = await query<{ id: string; paid: number }>(
      `SELECT i.id, i.paid FROM invitations i
       WHERE i.user_id = ? AND i.design_slug = ? AND i.paid = 0
         AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.invitation_id = i.id AND p.status = 'pending')
       ORDER BY i.updated_at DESC LIMIT 1`,
      [user.id, design.slug],
    ).catch(() => []);
  }

  if (!inv) {
    const id = randomUUID();
    await execute("INSERT INTO invitations (id, user_id, design_slug, code, data) VALUES (?, ?, ?, ?, ?)", [
      id,
      user.id,
      design.slug,
      randomBytes(5).toString("hex"),
      JSON.stringify(sanitizeInvite(draft ?? design.sample, design)),
    ]);
    inv = { id, paid: 0 };
  } else if (draft && !invitationId) {
    // Keep what they just typed in the editor.
    await execute("UPDATE invitations SET data = ? WHERE id = ? AND user_id = ?", [JSON.stringify(sanitizeInvite(draft, design)), inv.id, user.id]);
  }

  const res = await recordPayment(inv, design, {
    method: String(form.get("method") ?? ""),
    reference: String(form.get("tid") ?? ""),
    payerName: name,
    plan: String(form.get("plan") ?? ""),
    setup: form.get("setup") === "1",
    phone,
    receipt: read.receipt,
  });
  return res.ok ? { ok: true, id: inv.id, signedIn, email: user.email } : res;
}
