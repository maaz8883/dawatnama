"use client";

import type { InviteData, InviteEvent } from "@/lib/designs";

const eventOptions = ["Mayun", "Dholki", "Mehndi", "Nikah", "Baraat", "Rukhsati", "Walima"];

type Props = {
  data: InviteData;
  onChange: (next: InviteData) => void;
  isBirthday: boolean;
  /** Most events allowed for this design. */
  maxEvents?: number;
  /** A card from the collection: one or two names, free function names, no wording or letter. */
  card?: { couple: boolean; layout?: "events" | "person"; born?: boolean; minEvents?: number };
};

export default function InviteForm({ data, onChange, isBirthday, maxEvents = isBirthday ? 1 : 4, card }: Props) {
  if (card?.layout === "person") return <PersonForm data={data} onChange={onChange} born={Boolean(card.born)} />;
  if (card) return <CardForm data={data} onChange={onChange} maxEvents={maxEvents} minEvents={card.minEvents ?? 1} couple={card.couple} />;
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

/** The details a card from the collection takes. */
function CardForm({ data, onChange, maxEvents, minEvents, couple }: { data: InviteData; onChange: (next: InviteData) => void; maxEvents: number; minEvents: number; couple: boolean }) {
  const set = <K extends keyof InviteData>(k: K, v: InviteData[K]) => onChange({ ...data, [k]: v });
  const setEvent = (i: number, patch: Partial<InviteEvent>) =>
    onChange({ ...data, events: data.events.map((e, j) => (j === i ? { ...e, ...patch } : e)) });
  return (
    <div className="form">
      {couple ? (
        <>
          <div className="row">
            <label>
              First name
              <input value={data.nameA} onChange={(e) => set("nameA", e.target.value)} maxLength={30} />
            </label>
            <label>
              Second name
              <input value={data.nameB ?? ""} onChange={(e) => set("nameB", e.target.value)} maxLength={30} />
            </label>
          </div>
          <div className="row">
            <label>
              {data.nameA.trim() || "First name"}&apos;s family
              <input value={data.familyA ?? ""} onChange={(e) => set("familyA", e.target.value)} maxLength={60} placeholder="Mr. & Mrs. …" />
            </label>
            <label>
              {(data.nameB ?? "").trim() || "Second name"}&apos;s family
              <input value={data.familyB ?? ""} onChange={(e) => set("familyB", e.target.value)} maxLength={60} placeholder="Mr. & Mrs. …" />
            </label>
          </div>
        </>
      ) : (
        <label>
          Name on the card
          <input value={data.nameA} onChange={(e) => set("nameA", e.target.value)} maxLength={30} />
        </label>
      )}
      <label>
        Invited by
        <input value={data.hosts} onChange={(e) => set("hosts", e.target.value)} maxLength={60} />
      </label>

      <p className="panel-title small">{data.events.length > 1 ? "Functions" : "The day"}</p>
      {data.events.map((ev, i) => (
        <fieldset key={i} className="event-fields">
          <div className="row">
            <label>
              Function
              <input value={ev.name} onChange={(e) => setEvent(i, { name: e.target.value })} maxLength={30} list="card-functions" />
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
          {data.events.length > minEvents && (
            <button type="button" className="link danger" onClick={() => onChange({ ...data, events: data.events.filter((_, j) => j !== i) })}>
              Remove this function
            </button>
          )}
        </fieldset>
      ))}
      <datalist id="card-functions">
        {eventOptions.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
      {data.events.length < maxEvents && (
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => onChange({ ...data, events: [...data.events, { name: "", date: data.events.at(-1)?.date ?? "", time: "8:00 PM", venue: "" }] })}
        >
          + Add a function
        </button>
      )}
    </div>
  );
}

/** A card about one person: the name and its line, the family, birth details for a baby, one day. */
function PersonForm({ data, onChange, born }: { data: InviteData; onChange: (next: InviteData) => void; born: boolean }) {
  const set = <K extends keyof InviteData>(k: K, v: InviteData[K]) => onChange({ ...data, [k]: v });
  const ev = data.events[0];
  const setEvent = (patch: Partial<InviteEvent>) => onChange({ ...data, events: [{ ...ev, ...patch }] });
  const b = data.born ?? { date: "", time: "", weight: "" };
  return (
    <div className="form">
      <label>
        Name
        <input value={data.nameA} onChange={(e) => set("nameA", e.target.value)} maxLength={40} />
      </label>
      <label>
        Line under the name <span className="muted small">(optional)</span>
        <textarea value={data.message ?? ""} onChange={(e) => set("message", e.target.value)} maxLength={160} rows={2} />
      </label>
      <label>
        Parents
        <input value={data.parents ?? ""} onChange={(e) => set("parents", e.target.value)} maxLength={60} />
      </label>
      <div className="row">
        <label>
          Dada & Dadi
          <input value={data.dada ?? ""} onChange={(e) => set("dada", e.target.value)} maxLength={60} />
        </label>
        <label>
          Nana & Nani
          <input value={data.nana ?? ""} onChange={(e) => set("nana", e.target.value)} maxLength={60} />
        </label>
      </div>
      <label>
        Invited by
        <input value={data.hosts} onChange={(e) => set("hosts", e.target.value)} maxLength={60} />
      </label>
      {born && (
        <div className="row">
          <label>
            Born on
            <input value={b.date} onChange={(e) => set("born", { ...b, date: e.target.value })} maxLength={20} />
          </label>
          <label>
            At
            <input value={b.time} onChange={(e) => set("born", { ...b, time: e.target.value })} maxLength={20} />
          </label>
          <label>
            Weight
            <input value={b.weight} onChange={(e) => set("born", { ...b, weight: e.target.value })} maxLength={20} />
          </label>
        </div>
      )}
      {ev && (
        <fieldset className="event-fields">
          <p className="panel-title small">{ev.name}</p>
          <div className="row">
            <label>
              Date
              <input type="date" value={ev.date} onChange={(e) => setEvent({ date: e.target.value })} />
            </label>
            <label>
              Time
              <input value={ev.time} onChange={(e) => setEvent({ time: e.target.value })} placeholder="1:00 PM" maxLength={12} />
            </label>
          </div>
          <label>
            Venue
            <input value={ev.venue} onChange={(e) => setEvent({ venue: e.target.value })} placeholder="Place, city" maxLength={80} />
          </label>
        </fieldset>
      )}
    </div>
  );
}
