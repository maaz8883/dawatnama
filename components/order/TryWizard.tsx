"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import InviteExperience from "@/components/experience/InviteExperience";
import PhoneFrame from "@/components/experience/PhoneFrame";
import Watermark from "@/components/order/Watermark";
import type { Design, InviteData, InviteEvent } from "@/lib/designs";
import { loadDraft, saveDraft } from "@/lib/draft";
import { formatPrice } from "@/lib/site";

const EVENT_OPTIONS = ["Mayun", "Dholki", "Mehndi", "Nikah", "Baraat", "Rukhsati", "Walima"];

type Step = { id: "couple" | "child" | "details" | "person" | "kin" | "family" | "events" | "message" | "preview"; title: string; hint: string };

export default function TryWizard({ design }: { design: Design }) {
  const router = useRouter();
  const isBirthday = design.category === "birthday";
  const maxEvents = design.maxEvents ?? (isBirthday ? 1 : 4);
  const [data, setData] = useState<InviteData>(design.sample);
  const [loaded, setLoaded] = useState(false);
  const [i, setI] = useState(0);
  const [replay, setReplay] = useState(0);

  const card = design.card;
  const steps: Step[] = useMemo(
    () =>
      card?.layout === "person"
        ? [
            { id: "person", title: "The name", hint: "The name the card is about, and the line under it." },
            { id: "kin", title: "The family", hint: card.born ? "Parents, grandparents and the birth details." : "Parents and grandparents." },
            { id: "events", title: "The day", hint: "When and where." },
            { id: "preview", title: "Your card", hint: "Have a look. You can still change anything." },
          ]
        : card
        ? card.couple
          ? [
              { id: "couple", title: "The names", hint: "As you want guests to read them, in the order the card shows them." },
              { id: "family", title: "The families", hint: "The parents' names, and who is inviting." },
              { id: "events", title: maxEvents === 1 ? "The date" : "The functions", hint:
                  (design.minEvents ?? 1) > 1
                    ? design.minEvents === maxEvents
                      ? `This card has a section for each of its ${maxEvents} functions. Rename them and set the date, time and venue.`
                      : `At least ${design.minEvents} and up to ${maxEvents} functions, each with its own date, time and venue.`
                    : `Up to ${maxEvents} functions, each with its own date, time and venue.`,
              },
              { id: "preview", title: "Your card", hint: "Have a look. You can still change anything." },
            ]
          : [
              { id: "details", title: "The details", hint: "The name the card is about, and who is inviting." },
              { id: "events", title: data.events.length > 1 ? "The functions" : "The day", hint: "When and where." },
              { id: "preview", title: "Your card", hint: "Have a look. You can still change anything." },
            ]
        : isBirthday
        ? [
            { id: "child", title: "The birthday", hint: "Who is celebrating, and who is inviting." },
            { id: "events", title: "The party", hint: "When and where." },
            { id: "message", title: "A few words", hint: "Optional. Leave it empty for our default." },
            { id: "preview", title: "Your card", hint: "Have a look. You can still change anything." },
          ]
        : [
            { id: "couple", title: "The couple", hint: "Names as you want guests to read them." },
            { id: "family", title: "The families", hint: "Who is inviting, and the wording." },
            { id: "events", title: maxEvents === 1 ? "The date" : "The functions", hint: maxEvents === 1 ? "The day to save." : `Up to ${maxEvents} functions, each with its own date and venue.` },
            { id: "message", title: "A letter to your guests", hint: "Optional. Leave it empty for our default." },
            { id: "preview", title: "Your card", hint: "Have a look. You can still change anything." },
          ],
    [card, isBirthday, maxEvents, data.events.length],
  );
  const step = steps[i];
  const pct = Math.round(((i + 1) / steps.length) * 100);

  useEffect(() => {
    const d = loadDraft(design.slug);
    if (d) setData(d);
    setLoaded(true);
  }, [design.slug]);

  useEffect(() => {
    if (loaded) saveDraft(design.slug, data);
  }, [loaded, design.slug, data]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const set = <K extends keyof InviteData>(k: K, v: InviteData[K]) => setData((d) => ({ ...d, [k]: v }));
  const setEvent = (n: number, patch: Partial<InviteEvent>) =>
    setData((d) => ({ ...d, events: d.events.map((e, j) => (j === n ? { ...e, ...patch } : e)) }));
  const used = new Set(data.events.map((e) => e.name));
  const addEvent = () =>
    setData((d) => ({
      ...d,
      events: [...d.events, { name: card && !card.couple ? "" : EVENT_OPTIONS.find((o) => !used.has(o)) ?? "Walima", date: d.events.at(-1)?.date ?? "2027-01-01", time: "8:00 PM", venue: "" }],
    }));

  const missing =
    step.id === "couple"
      ? !data.nameA.trim() || !(data.nameB ?? "").trim()
      : step.id === "child" || step.id === "details" || step.id === "person"
        ? !data.nameA.trim()
        : step.id === "events"
          ? data.events.some((e) => !e.date || !e.name.trim())
          : false;

  const next = () => {
    if (i < steps.length - 1) setI(i + 1);
  };

  return (
    <div className="tw" role="dialog" aria-modal="true" aria-label={`Edit ${design.name}`}>
      <div className="tw-bg" aria-hidden />
      <div className="tw-shell">
        <div className="tw-panel">
          <div className="tw-top">
            <Link href={`/designs/${design.slug}`} className="tw-x" aria-label="Close and go back to the design">
              ×
            </Link>
            <div className="tw-meta">
              <span>{design.name}</span>
              <span>{pct}%</span>
            </div>
            <div className="tw-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <i style={{ width: `${pct}%` }} />
            </div>
          </div>

          <div className="tw-body" key={step.id}>
            <p className="tw-step">
              Step {i + 1} of {steps.length}
            </p>
            <h1 className="tw-title">{step.title}</h1>
            <p className="tw-hint">{step.hint}</p>

            {step.id === "couple" && card && (
              <div className="form">
                <label>
                  First name
                  <input autoFocus value={data.nameA} onChange={(e) => set("nameA", e.target.value)} maxLength={30} placeholder={`e.g. ${design.sample.nameA}`} />
                </label>
                <label>
                  Second name
                  <input value={data.nameB ?? ""} onChange={(e) => set("nameB", e.target.value)} maxLength={30} placeholder={`e.g. ${design.sample.nameB}`} />
                </label>
              </div>
            )}

            {step.id === "person" && (
              <div className="form">
                <label>
                  Name
                  <input autoFocus value={data.nameA} onChange={(e) => set("nameA", e.target.value)} maxLength={40} placeholder={`e.g. ${design.sample.nameA}`} />
                </label>
                <label>
                  Line under the name <span className="muted small">(optional)</span>
                  <textarea value={data.message ?? ""} onChange={(e) => set("message", e.target.value)} maxLength={160} rows={2} placeholder={design.sample.message} />
                </label>
              </div>
            )}

            {step.id === "kin" && (
              <div className="form">
                <label>
                  Parents
                  <input value={data.parents ?? ""} onChange={(e) => set("parents", e.target.value)} maxLength={60} placeholder={`e.g. ${design.sample.parents ?? ""}`} />
                </label>
                <div className="row">
                  <label>
                    Dada & Dadi
                    <input value={data.dada ?? ""} onChange={(e) => set("dada", e.target.value)} maxLength={60} placeholder="Mr. & Mrs. …" />
                  </label>
                  <label>
                    Nana & Nani
                    <input value={data.nana ?? ""} onChange={(e) => set("nana", e.target.value)} maxLength={60} placeholder="Mr. & Mrs. …" />
                  </label>
                </div>
                <label>
                  Invited by
                  <input value={data.hosts} onChange={(e) => set("hosts", e.target.value)} maxLength={60} placeholder={`e.g. ${design.sample.hosts}`} />
                </label>
                {card?.born && (
                  <div className="row">
                    <label>
                      Born on
                      <input value={data.born?.date ?? ""} onChange={(e) => set("born", { date: e.target.value, time: data.born?.time ?? "", weight: data.born?.weight ?? "" })} maxLength={20} placeholder="e.g. 22 Dec" />
                    </label>
                    <label>
                      At
                      <input value={data.born?.time ?? ""} onChange={(e) => set("born", { date: data.born?.date ?? "", time: e.target.value, weight: data.born?.weight ?? "" })} maxLength={20} placeholder="e.g. 9:30 am" />
                    </label>
                    <label>
                      Weight
                      <input value={data.born?.weight ?? ""} onChange={(e) => set("born", { date: data.born?.date ?? "", time: data.born?.time ?? "", weight: e.target.value })} maxLength={20} placeholder="e.g. 3.2 kg" />
                    </label>
                  </div>
                )}
              </div>
            )}

            {step.id === "details" && (
              <div className="form">
                <label>
                  Name on the card
                  <input autoFocus value={data.nameA} onChange={(e) => set("nameA", e.target.value)} maxLength={30} placeholder={`e.g. ${design.sample.nameA}`} />
                </label>
                <label>
                  Invited by
                  <input value={data.hosts} onChange={(e) => set("hosts", e.target.value)} maxLength={60} placeholder={`e.g. ${design.sample.hosts}`} />
                </label>
              </div>
            )}

            {step.id === "couple" && !card && (
              <div className="form">
                <label>
                  Groom&apos;s name
                  <input autoFocus value={data.nameA} onChange={(e) => set("nameA", e.target.value)} maxLength={30} placeholder="e.g. Hamza" />
                </label>
                <label>
                  Bride&apos;s name
                  <input value={data.nameB ?? ""} onChange={(e) => set("nameB", e.target.value)} maxLength={30} placeholder="e.g. Ayesha" />
                </label>
              </div>
            )}

            {step.id === "child" && (
              <div className="form">
                <div className="row">
                  <label>
                    Child&apos;s name
                    <input autoFocus value={data.nameA} onChange={(e) => set("nameA", e.target.value)} maxLength={30} />
                  </label>
                  <label>
                    Turning
                    <input type="number" min={1} max={100} value={data.age ?? 1} onChange={(e) => set("age", Number(e.target.value))} />
                  </label>
                </div>
                <label>
                  Invited by
                  <input value={data.hosts} onChange={(e) => set("hosts", e.target.value)} maxLength={60} placeholder="e.g. Ammi & Abbu" />
                </label>
              </div>
            )}

            {step.id === "family" && card && (
              <div className="form">
                <label>
                  {data.nameA.trim() || "First name"}&apos;s family <span className="muted small">(parents)</span>
                  <input value={data.familyA ?? ""} onChange={(e) => set("familyA", e.target.value)} maxLength={60} placeholder="Mr. & Mrs. …" />
                </label>
                <label>
                  {(data.nameB ?? "").trim() || "Second name"}&apos;s family <span className="muted small">(parents)</span>
                  <input value={data.familyB ?? ""} onChange={(e) => set("familyB", e.target.value)} maxLength={60} placeholder="Mr. & Mrs. …" />
                </label>
                <label>
                  Invited by
                  <input value={data.hosts} onChange={(e) => set("hosts", e.target.value)} maxLength={60} placeholder={`e.g. ${design.sample.hosts}`} />
                </label>
              </div>
            )}

            {step.id === "family" && !card && (
              <div className="form">
                <label>
                  Groom&apos;s family <span className="muted small">(son of)</span>
                  <input value={data.familyA ?? ""} onChange={(e) => set("familyA", e.target.value)} maxLength={60} placeholder="Mr. & Mrs. …" />
                </label>
                <label>
                  Bride&apos;s family <span className="muted small">(daughter of)</span>
                  <input value={data.familyB ?? ""} onChange={(e) => set("familyB", e.target.value)} maxLength={60} placeholder="Mr. & Mrs. …" />
                </label>
                <label>
                  Invited by
                  <input value={data.hosts} onChange={(e) => set("hosts", e.target.value)} maxLength={60} placeholder="e.g. The Siddiqui family" />
                </label>
                <div className="tw-choice" role="radiogroup" aria-label="Wording">
                  {(
                    [
                      ["muslim", "Islamic", "Opens with Bismillah"],
                      ["general", "General", "No religious wording"],
                    ] as const
                  ).map(([v, t, s]) => (
                    <button key={v} type="button" role="radio" aria-checked={data.wording === v} className={data.wording === v ? "on" : ""} onClick={() => set("wording", v)}>
                      <b>{t}</b>
                      <span>{s}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step.id === "events" && (
              <div className="form">
                {data.events.map((ev, n) => (
                  <fieldset key={n} className="tw-event">
                    <div className="row">
                      <label>
                        {maxEvents === 1 && !isBirthday ? "Occasion" : "Function"}
                        {card?.layout === "person" ? (
                          <input value={ev.name} readOnly aria-readonly />
                        ) : card ? (
                          <input value={ev.name} onChange={(e) => setEvent(n, { name: e.target.value })} maxLength={30} list="tw-functions" placeholder="e.g. Nikah" />
                        ) : isBirthday || maxEvents === 1 ? (
                          <input value={ev.name} onChange={(e) => setEvent(n, { name: e.target.value })} maxLength={30} />
                        ) : (
                          <select value={ev.name} onChange={(e) => setEvent(n, { name: e.target.value })}>
                            {[...new Set([ev.name, ...EVENT_OPTIONS])].map((o) => (
                              <option key={o}>{o}</option>
                            ))}
                          </select>
                        )}
                      </label>
                      <label>
                        Date
                        <input type="date" value={ev.date} onChange={(e) => setEvent(n, { date: e.target.value })} />
                      </label>
                    </div>
                    <div className="row">
                      <label>
                        Time
                        <input value={ev.time} onChange={(e) => setEvent(n, { time: e.target.value })} placeholder="8:00 PM" maxLength={12} />
                      </label>
                      <label>
                        Venue
                        <input value={ev.venue} onChange={(e) => setEvent(n, { venue: e.target.value })} placeholder="Hall name, city" maxLength={80} />
                      </label>
                    </div>
                    {data.events.length > (design.minEvents ?? 1) && (
                      <button type="button" className="link danger" onClick={() => setData((d) => ({ ...d, events: d.events.filter((_, j) => j !== n) }))}>
                        Remove {ev.name}
                      </button>
                    )}
                  </fieldset>
                ))}
                {card && (
                  <datalist id="tw-functions">
                    {EVENT_OPTIONS.map((o) => (
                      <option key={o} value={o} />
                    ))}
                  </datalist>
                )}
                {data.events.length < maxEvents && (
                  <button type="button" className="btn btn-ghost" onClick={addEvent}>
                    + Add a function
                  </button>
                )}
              </div>
            )}

            {step.id === "message" && (
              <div className="form">
                <label>
                  Your words <span className="muted small">(optional)</span>
                  <textarea value={data.message ?? ""} onChange={(e) => set("message", e.target.value)} maxLength={400} rows={5} placeholder="Leave empty for our default message" />
                </label>
                <p className="muted small">{400 - (data.message ?? "").length} characters left</p>
              </div>
            )}

            {step.id === "preview" && (
              <div className="tw-done">
                <div className="tw-phone-inline">
                  <PhoneFrame>
                    <div className="phone-app">
                      <InviteExperience key={`p${replay}`} theme={design.theme} data={data} demo />
                    </div>
                    <Watermark />
                  </PhoneFrame>
                </div>
                <p className="tw-saved">Saved on this phone. Nothing to pay yet.</p>
                <a className="text-link" href={`/try/${design.slug}/preview`} target="_blank" rel="noreferrer">
                  Open full-screen preview ↗
                </a>
                <div className="tw-final">
                  <button className="pill-btn dark" onClick={() => router.push(`/buy/${design.slug}`)}>
                    Buy now · {formatPrice(design.price)} <span aria-hidden>↗</span>
                  </button>
                  <button className="pill-btn ghost" onClick={() => router.push(`/dashboard/new?design=${design.slug}`)}>
                    Save to my account
                  </button>
                </div>
                <p className="muted small">Saving to your account lets you come back and edit from any phone. You can pay later.</p>
              </div>
            )}
          </div>

          <div className="tw-nav">
            <button className="link" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>
              ← Back
            </button>
            {step.id !== "preview" && (
              <button className="pill-btn dark" onClick={next} disabled={missing}>
                {i === steps.length - 2 ? "See my card" : "Continue"} <span aria-hidden>→</span>
              </button>
            )}
          </div>
        </div>

        <aside className="tw-live" aria-label="Live preview">
          <PhoneFrame>
            <div className="phone-app">
              <InviteExperience key={`l${replay}`} theme={design.theme} data={data} demo />
            </div>
            <Watermark />
          </PhoneFrame>
          <button className="link tw-replay" onClick={() => setReplay((r) => r + 1)}>
            ↺ Play the opening again
          </button>
        </aside>
      </div>
    </div>
  );
}
