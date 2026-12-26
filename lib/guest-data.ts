import "server-only";
import { query } from "@/lib/db";
import { parseKeys } from "@/lib/guests";

export type GuestRow = { id: string; code: string; name: string; phone: string; events: string[] };
export type ReplyRow = { id: string; guestId: string | null; name: string; attending: boolean; events: string[]; party: number; message: string; at: string };

/** True when the Phase 3 tables have not been created yet (db/migrations/002_guests_rsvps.sql). */
export function isMissingTable(err: unknown) {
  const e = err as { code?: string; errno?: number };
  return e?.code === "ER_NO_SUCH_TABLE" || e?.errno === 1146;
}

/** A customer's guests and replies for one invitation. Call only after checking the invitation is theirs. */
export async function loadGuestsAndReplies(invitationId: string) {
  try {
    return { ...(await load(invitationId)), ready: true };
  } catch (err) {
    if (!isMissingTable(err)) throw err;
    console.error("[guests] The guests/rsvps tables are missing. Run db/migrations/002_guests_rsvps.sql on the database.");
    return { guests: [] as GuestRow[], replies: [] as ReplyRow[], ready: false };
  }
}

async function load(invitationId: string) {
  const [guests, replies] = await Promise.all([
    query<{ id: string; code: string; name: string; phone: string; events: string }>(
      "SELECT id, code, name, phone, events FROM guests WHERE invitation_id = ? ORDER BY created_at, name",
      [invitationId],
    ),
    query<{ id: string; guest_id: string | null; name: string; attending: number; events: string; party: number; message: string; updated_at: Date | string }>(
      "SELECT id, guest_id, name, attending, events, party, message, updated_at FROM rsvps WHERE invitation_id = ? ORDER BY updated_at DESC",
      [invitationId],
    ),
  ]);
  return {
    guests: guests.map<GuestRow>((g) => ({ id: g.id, code: g.code, name: g.name, phone: g.phone, events: parseKeys(g.events) })),
    replies: replies.map<ReplyRow>((r) => ({
      id: r.id,
      guestId: r.guest_id,
      name: r.name,
      attending: Boolean(r.attending),
      events: parseKeys(r.events),
      party: Number(r.party),
      message: r.message,
      at: new Date(typeof r.updated_at === "string" ? r.updated_at.replace(" ", "T") + "Z" : r.updated_at).toISOString(),
    })),
  };
}

export type BlessingRow = { id: string; name: string; message: string; at: string };

/** Blessings guests sent, newest first. `null` when the table has not been created yet. */
export async function loadBlessings(invitationId: string): Promise<BlessingRow[] | null> {
  try {
    const rows = await query<{ id: string; name: string; message: string; created_at: Date | string }>(
      "SELECT id, name, message, created_at FROM blessings WHERE invitation_id = ? ORDER BY created_at DESC LIMIT 500",
      [invitationId],
    );
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      message: r.message,
      at: new Date(typeof r.created_at === "string" ? r.created_at.replace(" ", "T") + "Z" : r.created_at).toISOString(),
    }));
  } catch (err) {
    if (!isMissingTable(err)) throw err;
    return null;
  }
}
