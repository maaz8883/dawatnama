"use server";

import { randomUUID } from "node:crypto";
import { execute, query } from "@/lib/db";
import { isMissingTable } from "@/lib/guest-data";
import { cleanName, eventsFor, parseKeys, type RsvpInput } from "@/lib/guests";
import { parseInviteData } from "@/lib/invite";

const CODE = /^[0-9a-f]{6,32}$/;
const MAX_REPLIES = 2000;

type Res = { ok: true } | { ok: false; error: string };

/** Saves a guest's reply. Anyone with the link can call this, so everything is checked here. */
export async function submitRsvp(code: string, guestCode: string | null, input: RsvpInput): Promise<Res> {
  try {
    return await save(code, guestCode, input);
  } catch (err) {
    if (!isMissingTable(err)) throw err;
    console.error("[rsvp] The guests/rsvps tables are missing. Run db/migrations/002_guests_rsvps.sql on the database.");
    return { ok: false, error: "Replies aren't switched on for this invitation yet. Please try again later." };
  }
}

async function save(code: string, guestCode: string | null, input: RsvpInput): Promise<Res> {
  if (!CODE.test(String(code)) || (guestCode !== null && !CODE.test(String(guestCode)))) return { ok: false, error: "This link is not valid." };
  const [inv] = await query<{ id: string; data: string }>(
    `SELECT id, data FROM invitations
     WHERE code = ? AND status = 'published' AND (expires_at IS NULL OR expires_at > UTC_TIMESTAMP())`,
    [code],
  );
  if (!inv) return { ok: false, error: "This invitation is no longer accepting replies." };

  let guest: { id: string; name: string; events: string[] } | null = null;
  if (guestCode) {
    const [g] = await query<{ id: string; name: string; events: string }>(
      "SELECT id, name, events FROM guests WHERE code = ? AND invitation_id = ?",
      [guestCode, inv.id],
    );
    if (!g) return { ok: false, error: "This link is not valid." };
    guest = { id: g.id, name: g.name, events: parseKeys(g.events) };
  }

  const name = guest?.name ?? cleanName(input?.name);
  if (!name) return { ok: false, error: "Please write your name." };
  const allowed = eventsFor(parseInviteData(inv.data).events, guest ? guest.events : null).map((x) => x.key);
  const picked = Array.isArray(input?.events) ? input.events.filter((k) => typeof k === "string" && allowed.includes(k)) : [];
  const attending = Boolean(input?.attending) && picked.length > 0;
  const party = attending ? Math.min(20, Math.max(1, Math.round(Number(input?.party) || 1))) : 0;
  const message = typeof input?.message === "string" ? input.message.trim().slice(0, 500) : "";
  const events = JSON.stringify(attending ? picked : []);

  if (guest) {
    await execute(
      `INSERT INTO rsvps (id, invitation_id, guest_id, name, attending, events, party, message) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE attending = VALUES(attending), events = VALUES(events), party = VALUES(party), message = VALUES(message)`,
      [randomUUID(), inv.id, guest.id, name, attending ? 1 : 0, events, party, message],
    );
  } else {
    const [{ n }] = await query<{ n: number }>("SELECT COUNT(*) AS n FROM rsvps WHERE invitation_id = ?", [inv.id]);
    if (Number(n) >= MAX_REPLIES) return { ok: false, error: "Replies are closed for this invitation." };
    await execute(
      "INSERT INTO rsvps (id, invitation_id, guest_id, name, attending, events, party, message) VALUES (?, ?, NULL, ?, ?, ?, ?, ?)",
      [randomUUID(), inv.id, name, attending ? 1 : 0, events, party, message],
    );
  }
  return { ok: true };
}

const MAX_BLESSINGS = 1000;

/** Saves a guest's blessing. Anyone with the link can call this, so everything is checked here. */
export async function sendBlessing(code: string, guestCode: string | null, input: { name?: string; message?: string }): Promise<Res> {
  try {
    if (!CODE.test(String(code)) || (guestCode !== null && !CODE.test(String(guestCode)))) return { ok: false, error: "This link is not valid." };
    const [inv] = await query<{ id: string }>(
      `SELECT id FROM invitations WHERE code = ? AND status = 'published' AND (expires_at IS NULL OR expires_at > UTC_TIMESTAMP())`,
      [code],
    );
    if (!inv) return { ok: false, error: "This invitation is no longer accepting blessings." };
    let guest: { id: string; name: string } | null = null;
    if (guestCode) {
      const [g] = await query<{ id: string; name: string }>("SELECT id, name FROM guests WHERE code = ? AND invitation_id = ?", [guestCode, inv.id]);
      if (!g) return { ok: false, error: "This link is not valid." };
      guest = g;
    }
    const name = guest?.name ?? cleanName(input?.name);
    if (!name) return { ok: false, error: "Please write your name." };
    const message = typeof input?.message === "string" ? input.message.trim().slice(0, 500) : "";
    if (message.length < 2) return { ok: false, error: "Please write a few words." };
    const [{ n }] = await query<{ n: number }>("SELECT COUNT(*) AS n FROM blessings WHERE invitation_id = ?", [inv.id]);
    if (Number(n) >= MAX_BLESSINGS) return { ok: false, error: "This invitation has received all the blessings it can hold." };
    await execute("INSERT INTO blessings (id, invitation_id, guest_id, name, message) VALUES (?, ?, ?, ?, ?)", [randomUUID(), inv.id, guest?.id ?? null, name, message]);
    return { ok: true };
  } catch (err) {
    if (!isMissingTable(err)) throw err;
    console.error("[blessing] The blessings table is missing. Run db/migrations/008_blessings.sql on the database.");
    return { ok: false, error: "Blessings aren't switched on for this invitation yet. Please try again later." };
  }
}
