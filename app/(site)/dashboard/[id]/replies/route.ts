import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { loadGuestsAndReplies } from "@/lib/guest-data";
import { eventKeys, parseInviteData } from "@/lib/invite";

/** Replies as a CSV file that opens in Excel or Google Sheets. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) return new NextResponse("Please log in.", { status: 401 });
  const [inv] = await query<{ id: string; data: string; code: string }>("SELECT id, data, code FROM invitations WHERE id = ? AND user_id = ?", [
    id,
    user.id,
  ]);
  if (!inv) return new NextResponse("Not found.", { status: 404 });

  const events = parseInviteData(inv.data).events;
  const keys = eventKeys(events);
  const nameOf = (k: string) => events[keys.indexOf(k)]?.name ?? k;
  const { guests, replies } = await loadGuestsAndReplies(inv.id);

  // Excel would treat a cell starting with = + - @ as a formula; prefix those with an apostrophe.
  const cell = (v: string | number) => {
    let s = String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const rows: (string | number)[][] = [["Name", "Answer", "Guests", "Events", "Message", "Replied at (UTC)", "Invited to"]];
  const replied = new Set(replies.map((r) => r.guestId).filter(Boolean));
  for (const r of replies) {
    const g = guests.find((x) => x.id === r.guestId);
    rows.push([
      r.name,
      r.attending ? "Coming" : "Not coming",
      r.attending ? r.party : 0,
      r.events.map(nameOf).join(", "),
      r.message,
      r.at.replace("T", " ").slice(0, 16),
      g ? g.events.map(nameOf).join(", ") : "General link",
    ]);
  }
  for (const g of guests.filter((g) => !replied.has(g.id))) {
    rows.push([g.name, "No reply yet", "", "", "", "", g.events.map(nameOf).join(", ")]);
  }
  const csv = "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="replies-${inv.code}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
