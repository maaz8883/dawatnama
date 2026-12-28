import "server-only";
import { cache } from "react";
import { getDesign } from "@/lib/card-designs";
import { dbConfigured, query } from "@/lib/db";
import { isMissingTable } from "@/lib/guest-data";
import { eventsFor, parseKeys, type Reply } from "@/lib/guests";
import { parseInviteData } from "@/lib/invite";
import { listPhotos, photoSrc } from "@/lib/photos";

const CODE = /^[0-9a-f]{6,32}$/;

/** Everything the guest page needs: the published invitation, filtered to this guest's events. */
export const loadGuestView = cache(async (code: string, guestCode?: string, eventKey?: string) => {
  if (!CODE.test(code) || (guestCode !== undefined && !CODE.test(guestCode))) return null;
  if (!dbConfigured) return null;
  const [row] = await query<{ id: string; design_slug: string; data: string }>(
    `SELECT id, design_slug, data FROM invitations
     WHERE code = ? AND status = 'published' AND (expires_at IS NULL OR expires_at > UTC_TIMESTAMP())`,
    [code],
  );
  const design = row && getDesign(row.design_slug);
  if (!row || !design) return null;
  const invite = parseInviteData(row.data);

  let guest: { name: string; code: string } | null = null;
  let allowed: string[] | null = eventKey ? [eventKey] : null;
  let previous: Reply | null = null;
  if (guestCode) {
    const [g] = await query<{ id: string; name: string; events: string }>(
      "SELECT id, name, events FROM guests WHERE code = ? AND invitation_id = ?",
      [guestCode, row.id],
    ).catch((err) => {
      if (isMissingTable(err)) return [];
      throw err;
    });
    if (!g) return null;
    guest = { name: g.name, code: guestCode };
    allowed = parseKeys(g.events);
    const [r] = await query<{ attending: number; events: string; party: number; message: string }>(
      "SELECT attending, events, party, message FROM rsvps WHERE guest_id = ?",
      [g.id],
    );
    if (r) previous = { attending: Boolean(r.attending), events: parseKeys(r.events), party: r.party, message: r.message };
  }

  const visible = eventsFor(invite.events, allowed);
  const photos = (await listPhotos(row.id)) ?? [];
  return {
    design,
    invite: { ...invite, events: visible.map((v) => v.event), photos: photos.map((p) => ({ src: photoSrc(p.id), caption: p.caption })) },
    eventIds: visible.map((v) => v.key),
    guest,
    previous,
  };
});
