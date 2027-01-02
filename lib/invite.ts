import type { Design, InviteData, InviteEvent } from "@/lib/designs";

// Names, dates and places never need < > " or `; cards write them into the page as HTML.
const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[<>"`]/g, "").trim().slice(0, max) : "");

/** Cleans data coming from the browser before it is saved. */
export function sanitizeInvite(raw: unknown, design: Design): InviteData {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const isBirthday = design.category === "birthday";
  const rawEvents = Array.isArray(r.events) ? r.events : [];
  const events: InviteEvent[] = rawEvents.slice(0, design.maxEvents ?? (isBirthday ? 1 : 4)).map((e) => {
    const ev = (e && typeof e === "object" ? e : {}) as Record<string, unknown>;
    const date = str(ev.date, 10);
    return {
      name: str(ev.name, 30) || "Event",
      date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
      time: str(ev.time, 12),
      venue: str(ev.venue, 80),
    };
  });
  const age = Number(r.age);
  if (design.card?.layout === "person") {
    // One person's card: their name and the line under it, their family, birth details for a baby, one day.
    const b = (r.born && typeof r.born === "object" ? r.born : {}) as Record<string, unknown>;
    return {
      wording: "muslim",
      nameA: str(r.nameA, 40),
      nameB: "",
      hosts: str(r.hosts, 60),
      message: str(r.message, 160),
      parents: str(r.parents, 60),
      dada: str(r.dada, 60),
      nana: str(r.nana, 60),
      ...(design.card.born ? { born: { date: str(b.date, 20), time: str(b.time, 20), weight: str(b.weight, 20) } } : {}),
      events: (events.length ? events : design.sample.events).slice(0, 1).map((e) => ({ ...e, name: design.sample.events[0]?.name ?? e.name })),
    };
  }
  if (design.card) {
    // Cards from the collection: one or two names, families with a couple, and no separate letter.
    const couple = design.card.couple;
    return {
      wording: "muslim",
      nameA: str(r.nameA, 30),
      nameB: couple ? str(r.nameB, 30) : "",
      hosts: str(r.hosts, 60),
      familyA: couple ? str(r.familyA, 60) : "",
      familyB: couple ? str(r.familyB, 60) : "",
      message: "",
      // A card with a section for its later functions needs at least that many: the rest come from its sample.
      events: [...(events.length ? events : []), ...design.sample.events.slice(events.length, Math.max(events.length ? 0 : design.sample.events.length, design.minEvents ?? 1))],
    };
  }
  return {
    wording: r.wording === "general" ? "general" : "muslim",
    nameA: str(r.nameA, 30),
    ...(isBirthday ? { age: Number.isFinite(age) ? Math.min(100, Math.max(1, Math.round(age))) : 1 } : { nameB: str(r.nameB, 30) }),
    hosts: str(r.hosts, 60),
    ...(isBirthday ? {} : { familyA: str(r.familyA, 60), familyB: str(r.familyB, 60) }),
    message: str(r.message, 400),
    events: events.length ? events : design.sample.events,
  };
}

/** A short, stable key per event, used in per-event links (?e=mehndi). */
export function eventKeys(events: InviteEvent[]) {
  const seen = new Map<string, number>();
  return events.map((e) => {
    const base = e.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "event";
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  });
}

export function coupleTitle(data: InviteData, isBirthday: boolean) {
  if (isBirthday) return `${data.nameA || "Birthday"}'s birthday`;
  return data.nameB ? `${data.nameA || "?"} & ${data.nameB}` : data.nameA || "Invitation";
}

/** Invitation data from MySQL: a JSON string (LONGTEXT) or an already-parsed object (JSON column). */
export function parseInviteData(value: unknown): InviteData {
  return (typeof value === "string" ? JSON.parse(value) : value) as InviteData;
}
