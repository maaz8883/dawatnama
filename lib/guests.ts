import type { InviteEvent } from "@/lib/designs";
import { eventKeys } from "@/lib/invite";

export type Reply = { attending: boolean; events: string[]; party: number; message: string };
export type RsvpInput = Reply & { name: string };

/** Reads a JSON array of strings from the database, ignoring anything malformed. */
export function parseKeys(value: unknown): string[] {
  try {
    const v = typeof value === "string" ? JSON.parse(value) : value;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 20) : [];
  } catch {
    return [];
  }
}

/** The events (with their keys) a guest may see. Unknown keys are ignored; if none match, all events are shown. */
export function eventsFor(events: InviteEvent[], allowed: string[] | null) {
  const keys = eventKeys(events);
  const all = events.map((e, i) => ({ event: e, key: keys[i] }));
  if (!allowed) return all;
  const only = all.filter((x) => allowed.includes(x.key));
  return only.length ? only : all;
}

export function cleanName(v: unknown) {
  return typeof v === "string" ? v.replace(/[<>"`]/g, "").replace(/\s+/g, " ").trim().slice(0, 80) : "";
}
