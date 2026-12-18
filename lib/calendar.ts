import type { InviteEvent } from "@/lib/designs";

function parseClock(time: string): [number, number] {
  const m = time.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (!m) return [19, 0];
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  const ap = m[3]?.toLowerCase();
  if (ap === "pm" && h < 12) h += 12;
  if (ap === "am" && h === 12) h = 0;
  return [h, min];
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Google Calendar "add event" link, in Pakistan time, 3 hours long. */
export function calendarLink(ev: InviteEvent, title: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ev.date)) return null;
  const [h, m] = parseClock(ev.time);
  const [y, mo, d] = ev.date.split("-").map(Number);
  const start = new Date(Date.UTC(y, mo - 1, d, h, m));
  const end = new Date(start.getTime() + 3 * 3600_000);
  const fmt = (t: Date) =>
    `${t.getUTCFullYear()}${pad(t.getUTCMonth() + 1)}${pad(t.getUTCDate())}T${pad(t.getUTCHours())}${pad(t.getUTCMinutes())}00`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${ev.name} · ${title}`,
    dates: `${fmt(start)}/${fmt(end)}`,
    ctz: "Asia/Karachi",
    location: ev.venue,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function mapLink(venue: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`;
}
