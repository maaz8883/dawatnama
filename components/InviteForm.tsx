"use client";

import type { InviteData, InviteEvent } from "@/lib/designs";

const eventOptions = ["Mayun", "Dholki", "Mehndi", "Nikah", "Baraat", "Rukhsati", "Walima"];

type Props = {
  data: InviteData;
  onChange: (next: InviteData) => void;
  isBirthday: boolean;
  /** Most events allowed for this design. */
  maxEvents?: number;
};

export default function InviteForm({ data, onChange, isBirthday, maxEvents = isBirthday ? 1 : 4 }: Props) {
  const set = <K extends keyof InviteData>(k: K, v: InviteData[K]) => onChange({ ...data, [k]: v });
  const setEvent = (i: number, patch: Partial<InviteEvent>) =>
    onChange({ ...data, events: data.events.map((e, j) => (j === i ? { ...e, ...patch } : e)) });
  const addEvent = () =>
    onChange({
      ...data,
      events: [...data.events, { name: "Walima", date: data.events.at(-1)?.date ?? "2027-01-01", time: "8:00 PM", venue: "" }],
    });
  const removeEvent = (i: number) => onChange({ ...data, events: data.events.filter((_, j) => j !== i) });

  return (
    <div className="form">
      {!isBirthday && (
        <label>
          Wording
          <select value={data.wording} onChange={(e) => set("wording", e.target.value as InviteData["wording"])}>
            <option value="muslim">Islamic (with Bismillah)</option>
            <option value="general">General</option>
          </select>
        </label>
      )}
      <div className="row">
        <label>
          {isBirthday ? "Child's name" : "Groom's name"}
          <input value={data.nameA} onChange={(e) => set("nameA", e.target.value)} maxLength={30} />
        </label>
        {isBirthday ? (
          <label>
            Turning
            <input type="number" min={1} max={100} value={data.age ?? 1} onChange={(e) => set("age", Number(e.target.value))} />
          </label>
        ) : (
          <label>
            Bride&apos;s name
            <input value={data.nameB ?? ""} onChange={(e) => set("nameB", e.target.value)} maxLength={30} />
          </label>
        )}
      </div>
      <label>
        Invited by
        <input value={data.hosts} onChange={(e) => set("hosts", e.target.value)} maxLength={60} />
      </label>
      {!isBirthday && (
        <div className="row">
          <label>
            Groom&apos;s family
            <input value={data.familyA ?? ""} onChange={(e) => set("familyA", e.target.value)} maxLength={60} placeholder="Mr. & Mrs. …" />
          </label>
          <label>
            Bride&apos;s family
            <input value={data.familyB ?? ""} onChange={(e) => set("familyB", e.target.value)} maxLength={60} placeholder="Mr. & Mrs. …" />
          </label>
        </div>
      )}
      <label>
        Letter to your guests <span className="muted small">(optional)</span>
        <textarea
          value={data.message ?? ""}
          onChange={(e) => set("message", e.target.value)}
          maxLength={400}
          rows={3}
          placeholder="Leave empty for our default message"
        />
      </label>

      <p className="panel-title small">Events</p>
      {data.events.map((ev, i) => (
        <fieldset key={i} className="event-fields">
          <div className="row">
            <label>
              Event
              {isBirthday ? (
                <input value={ev.name} onChange={(e) => setEvent(i, { name: e.target.value })} maxLength={30} />
              ) : (
                <select value={ev.name} onChange={(e) => setEvent(i, { name: e.target.value })}>
                  {[...new Set([ev.name, ...eventOptions])].map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              )}
            </label>
            <label>
              Date
              <input type="date" value={ev.date} onChange={(e) => setEvent(i, { date: e.target.value })} />
            </label>
            <label>
              Time
              <input value={ev.time} onChange={(e) => setEvent(i, { time: e.target.value })} placeholder="8:00 PM" maxLength={12} />
            </label>
          </div>
          <label>
            Venue
            <input value={ev.venue} onChange={(e) => setEvent(i, { venue: e.target.value })} placeholder="Hall name, city" maxLength={80} />
          </label>
          {data.events.length > 1 && (
            <button type="button" className="link danger" onClick={() => removeEvent(i)}>
              Remove this event
            </button>
          )}
        </fieldset>
      ))}
      {!isBirthday && data.events.length < maxEvents && (
        <button type="button" className="btn btn-ghost" onClick={addEvent}>
          + Add an event
        </button>
      )}
    </div>
  );
}
