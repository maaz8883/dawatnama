"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Invitation from "@/components/Invitation";
import type { Design, InviteData, InviteEvent } from "@/lib/designs";
import { loadDraft, saveDraft } from "@/lib/draft";
import { formatPrice } from "@/lib/site";

const eventOptions = ["Mayun", "Mehndi", "Nikah", "Baraat", "Rukhsati", "Walima", "Dholki"];

export default function Editor({ design }: { design: Design }) {
  const [data, setData] = useState<InviteData>(design.sample);
  const [replayKey, setReplayKey] = useState(0);
  const isBirthday = design.category === "birthday";

  useEffect(() => {
    const draft = loadDraft(design.slug);
    if (draft) setData(draft);
  }, [design.slug]);

  useEffect(() => {
    saveDraft(design.slug, data);
  }, [design.slug, data]);

  const set = <K extends keyof InviteData>(k: K, v: InviteData[K]) => setData((d) => ({ ...d, [k]: v }));
  const setEvent = (i: number, patch: Partial<InviteEvent>) =>
    setData((d) => ({ ...d, events: d.events.map((e, j) => (j === i ? { ...e, ...patch } : e)) }));
  const addEvent = () =>
    setData((d) => ({
      ...d,
      events: [...d.events, { name: "Walima", date: d.events.at(-1)?.date ?? "2027-01-01", time: "8:00 PM", venue: "" }],
    }));
  const removeEvent = (i: number) => setData((d) => ({ ...d, events: d.events.filter((_, j) => j !== i) }));

  return (
    <section className="section editor">
      <div className="container editor-grid">
        <div className="editor-preview">
          <Invitation key={replayKey} theme={design.theme} data={data} />
          <button className="link replay" onClick={() => setReplayKey((k) => k + 1)}>
            ↺ Replay opening
          </button>
        </div>

        <div className="editor-panel">
          <p className="eyebrow">{design.tier} design</p>
          <h1>{design.name}</h1>
          <p className="muted">{design.summary}</p>
          <p className="price">
            <strong>{formatPrice(design.price)}</strong> <s>{formatPrice(design.originalPrice)}</s>
          </p>

          <h2 className="panel-title">Try it with your details</h2>
          <form className="form" onSubmit={(e) => e.preventDefault()}>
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
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={data.age ?? 1}
                    onChange={(e) => set("age", Number(e.target.value))}
                  />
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

            <p className="panel-title small">Events</p>
            {data.events.map((ev, i) => (
              <fieldset key={i} className="event-fields">
                <div className="row">
                  <label>
                    Event
                    {isBirthday ? (
                      <input value={ev.name} onChange={(e) => setEvent(i, { name: e.target.value })} />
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
                    <input value={ev.time} onChange={(e) => setEvent(i, { time: e.target.value })} placeholder="8:00 PM" />
                  </label>
                </div>
                <label>
                  Venue
                  <input value={ev.venue} onChange={(e) => setEvent(i, { venue: e.target.value })} placeholder="Hall name, city" />
                </label>
                {data.events.length > 1 && (
                  <button type="button" className="link danger" onClick={() => removeEvent(i)}>
                    Remove this event
                  </button>
                )}
              </fieldset>
            ))}
            {!isBirthday && data.events.length < 4 && (
              <button type="button" className="btn btn-ghost" onClick={addEvent}>
                + Add an event
              </button>
            )}
          </form>

          <div className="editor-cta">
            <Link className="btn btn-large" href={`/order/${design.slug}`}>
              Order this design
            </Link>
            <p className="muted small">Your details are carried over to the order form.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
