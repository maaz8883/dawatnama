"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";
import { execute, query } from "@/lib/db";
import { cleanName } from "@/lib/guests";
import { eventKeys, parseInviteData } from "@/lib/invite";
import { hasGuestList, isMissingColumn } from "@/lib/plans";

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
const MAX_GUESTS = 1000;

/** Pakistani numbers to international digits: 0300 1234567 → 923001234567. */
function cleanPhone(v: string) {
  let d = v.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = "92" + d.slice(1);
  if (d.length === 10 && d.startsWith("3")) d = "92" + d;
  return d.length >= 10 && d.length <= 15 ? d : "";
}

async function ownInvitation(invitationId: string) {
  const user = await getUser();
  if (!user) return null;
  const [row] = await query<{ id: string; data: string }>("SELECT id, data FROM invitations WHERE id = ? AND user_id = ?", [
    String(invitationId),
    user.id,
  ]);
  return row ?? null;
}

/**
 * Adds guests from a list, one per line. A phone number after a comma is kept for WhatsApp:
 * "Khalid Chacha & family, 0300 1234567".
 */
export async function addGuests(invitationId: string, list: string, events: string[]): Promise<Result<{ added: number }>> {
  const inv = await ownInvitation(invitationId);
  if (!inv) return { ok: false, error: "Please log in again." };
  try {
    const [p] = await query<{ paid: number; plan: string | null }>("SELECT paid, plan FROM invitations WHERE id = ?", [inv.id]);
    if (p?.paid && !hasGuestList(p.plan)) return { ok: false, error: "Guest links come with the Guest List plan." };
  } catch (err) {
    if (!isMissingColumn(err)) throw err;
  }
  const valid = eventKeys(parseInviteData(inv.data).events);
  const picked = (Array.isArray(events) ? events : []).filter((k) => valid.includes(k));
  if (!picked.length) return { ok: false, error: "Tick at least one event for these guests." };

  const rows = String(list ?? "")
    .split(/\r?\n/)
    .map((line) => {
      const m = line.match(/^(.*?)(?:[,\t]\s*([+\d][\d\s-]{8,}))?\s*$/);
      return { name: cleanName(m?.[1] ?? line), phone: cleanPhone(m?.[2] ?? "") };
    })
    .filter((r) => r.name);
  if (!rows.length) return { ok: false, error: "Write at least one name." };

  const [{ n }] = await query<{ n: number }>("SELECT COUNT(*) AS n FROM guests WHERE invitation_id = ?", [inv.id]);
  if (Number(n) + rows.length > MAX_GUESTS) return { ok: false, error: `You can add up to ${MAX_GUESTS} guests.` };

  const evJson = JSON.stringify(picked);
  for (const r of rows.slice(0, 300)) {
    await execute("INSERT INTO guests (id, invitation_id, code, name, phone, events) VALUES (?, ?, ?, ?, ?, ?)", [
      randomUUID(),
      inv.id,
      randomBytes(5).toString("hex"),
      r.name,
      r.phone,
      evJson,
    ]);
  }
  revalidatePath(`/dashboard/${inv.id}`);
  return { ok: true, added: Math.min(rows.length, 300) };
}

export async function updateGuestEvents(invitationId: string, guestId: string, events: string[]): Promise<Result> {
  const inv = await ownInvitation(invitationId);
  if (!inv) return { ok: false, error: "Please log in again." };
  const valid = eventKeys(parseInviteData(inv.data).events);
  const picked = (Array.isArray(events) ? events : []).filter((k) => valid.includes(k));
  if (!picked.length) return { ok: false, error: "A guest needs at least one event." };
  await execute("UPDATE guests SET events = ? WHERE id = ? AND invitation_id = ?", [JSON.stringify(picked), String(guestId), inv.id]);
  revalidatePath(`/dashboard/${inv.id}`);
  return { ok: true };
}

export async function removeGuest(invitationId: string, guestId: string): Promise<Result> {
  const inv = await ownInvitation(invitationId);
  if (!inv) return { ok: false, error: "Please log in again." };
  await execute("DELETE FROM guests WHERE id = ? AND invitation_id = ?", [String(guestId), inv.id]);
  revalidatePath(`/dashboard/${inv.id}`);
  return { ok: true };
}

export async function removeReply(invitationId: string, replyId: string): Promise<Result> {
  const inv = await ownInvitation(invitationId);
  if (!inv) return { ok: false, error: "Please log in again." };
  await execute("DELETE FROM rsvps WHERE id = ? AND invitation_id = ?", [String(replyId), inv.id]);
  revalidatePath(`/dashboard/${inv.id}`);
  return { ok: true };
}

export async function removeBlessing(invitationId: string, blessingId: string): Promise<Result> {
  const inv = await ownInvitation(invitationId);
  if (!inv) return { ok: false, error: "Please log in again." };
  await execute("DELETE FROM blessings WHERE id = ? AND invitation_id = ?", [String(blessingId), inv.id]);
  revalidatePath(`/dashboard/${inv.id}`);
  return { ok: true };
}
