"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import InviteExperience from "@/components/experience/InviteExperience";
import PhoneFrame from "@/components/experience/PhoneFrame";
import type { Design, InviteData } from "@/lib/designs";
import { saveDraft } from "@/lib/draft";

/** "See your names on the card": type on the left, the phone updates on the right. */
export default function LiveBuilder({ designs }: { designs: Design[] }) {
  const router = useRouter();
  const [slug, setSlug] = useState(designs[0].slug);
  const design = designs.find((d) => d.slug === slug) ?? designs[0];
  const isBirthday = design.category === "birthday";
  const [nameA, setNameA] = useState("");
  const [nameB, setNameB] = useState("");
  const [age, setAge] = useState(5);
  const [date, setDate] = useState("");
  const [venue, setVenue] = useState("");

  const data: InviteData = useMemo(() => {
    const s = design.sample;
    const [firstEvent, ...rest] = s.events;
    return {
      ...s,
      nameA: nameA || s.nameA,
      ...(isBirthday ? { age } : { nameB: nameB || s.nameB }),
      events: [{ ...firstEvent, date: date || firstEvent.date, venue: venue || firstEvent.venue }, ...rest],
    };
  }, [design, isBirthday, nameA, nameB, age, date, venue]);

  // The names typed here go with the customer: the editor and checkout open with them filled in.
  const go = (to: "buy" | "try") => {
    saveDraft(design.slug, data);
    router.push(to === "buy" ? `/buy/${design.slug}` : `/try/${design.slug}`);
  };

  return (
    <section className="section builder" id="try">
      <div className="container builder-grid">
        <div data-reveal>
          <p className="eyebrow">Make it yours</p>
          <h2 className="display">
            Type your names. <em>Watch the card change.</em>
          </h2>
          <p className="lead">This is exactly what your guests will see. Scroll inside the phone to check every detail.</p>

          <div className="chips" role="radiogroup" aria-label="Design">
            {designs.map((d) => (
              <button
                key={d.slug}
                role="radio"
                aria-checked={d.slug === slug}
                className={`chip ${d.slug === slug ? "active" : ""}`}
                onClick={() => setSlug(d.slug)}
              >
                <span className="chip-dot" style={{ background: d.swatch[0], boxShadow: `inset 0 0 0 3px ${d.swatch[1]}` }} />
                {d.name}
              </button>
            ))}
          </div>

          <div className="form builder-form">
            <div className="row">
              <label>
                {isBirthday ? "Child's name" : "Groom's name"}
                <input value={nameA} onChange={(e) => setNameA(e.target.value)} placeholder={design.sample.nameA} maxLength={30} />
              </label>
              {isBirthday ? (
                <label>
                  Turning
                  <input type="number" min={1} max={100} value={age} onChange={(e) => setAge(Number(e.target.value) || 1)} />
                </label>
              ) : (
                <label>
                  Bride&apos;s name
                  <input value={nameB} onChange={(e) => setNameB(e.target.value)} placeholder={design.sample.nameB} maxLength={30} />
                </label>
              )}
            </div>
            <div className="row">
              <label>
                {design.sample.events[0].name} date
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
              <label>
                Venue
                <input value={venue} onChange={(e) => setVenue(e.target.value)} placeholder={design.sample.events[0].venue} maxLength={80} />
              </label>
            </div>
            <div className="cta-row">
              <button className="btn btn-large" onClick={() => go("buy")}>
                Order with these names
              </button>
              <button className="btn btn-ghost btn-large" onClick={() => go("try")}>
                Add more details, free
              </button>
            </div>
          </div>
        </div>

        <div className="builder-phone" data-reveal>
          <PhoneFrame>
            <div className="phone-app">
              <InviteExperience key={design.slug} theme={design.theme} data={data} startOpen demo />
            </div>
          </PhoneFrame>
          <p className="muted small center">Live preview · scroll inside the phone</p>
        </div>
      </div>
    </section>
  );
}
