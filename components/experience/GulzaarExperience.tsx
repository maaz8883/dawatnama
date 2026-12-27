"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { initials } from "@/components/Invitation";
import { ArchCap, EventIcon, GardenDoor, GardenScene, GzLantern, Rose, RoseSpray } from "@/components/experience/gulzaar-art";
import type { ExperienceHandle, ExperienceProps, SectionId } from "@/components/experience/InviteExperience";
import { calendarLink, mapLink } from "@/lib/calendar";
import { formatDate } from "@/lib/designs";
import { coupleTitle, eventKeys } from "@/lib/invite";
import { site } from "@/lib/site";
import { getSound, type Sfx } from "@/lib/sound";
import { urduName } from "@/lib/urdu";

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const MOMENT_SOUND: Partial<Record<string, [Sfx, number?, number?][]>> = {
  letter: [["chime", 0, 1.2]],
  reveal: [["sparkle", 0]],
  countdown: [["drop", 0, 1], ["drop", 260, 1.2], ["drop", 520, 1.5]],
  closing: [["rise", 0]],
};

/**
 * The Gulzaar card: garden doors open onto a rose garden, then a letter under an arch,
 * a heart to scratch for the date, the events along a path, a countdown, RSVP and a thank-you.
 */
const GulzaarExperience = forwardRef<ExperienceHandle, ExperienceProps>(function GulzaarExperience(
  { data, scroller = "self", startOpen = false, demo = false, rsvp = false, onRsvp, onBlessing, eventIds, previous = null, guestName, onOpenChange },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"closed" | "opening" | "open">(startOpen ? "open" : "closed");
  const [pressing, setPressing] = useState(false);
  const ids = eventIds ?? eventKeys(data.events);
  const [rsvpSent, setRsvpSent] = useState(false);
  const [editing, setEditing] = useState(!previous);
  const [attending, setAttending] = useState(previous ? previous.attending : true);
  const [going, setGoing] = useState<boolean[]>(() => ids.map((k) => (previous && previous.attending ? previous.events.includes(k) : true)));
  const [party, setParty] = useState(previous?.party || 2);
  const [rName, setRName] = useState("");
  const [rMsg, setRMsg] = useState(previous?.message ?? "");
  const [rError, setRError] = useState("");
  const [sending, setSending] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const soundRef = useRef(false);
  const ownsMusic = useRef(false);
  const played = useRef(new Set<string>());
  const timers = useRef<number[]>([]);
  const [resetKey, setResetKey] = useState(0);

  const title = coupleTitle(data, false);
  const first = data.events[0];
  const muslim = data.wording === "muslim";

  useEffect(() => {
    const on = demo ? false : getSound().on;
    soundRef.current = on;
    setSoundOn(on);
  }, [demo]);

  const sfx = useCallback((name: Sfx, delay = 0, pitch = 1) => {
    if (!soundRef.current) return;
    if (delay) timers.current.push(window.setTimeout(() => getSound().play(name, { pitch }), delay));
    else getSound().play(name, { pitch });
  }, []);

  const startMusic = useCallback(() => {
    if (!soundRef.current) return;
    getSound().startMusic("gulzaar");
    ownsMusic.current = true;
  }, []);

  const stopMusic = useCallback(() => {
    if (ownsMusic.current) getSound().stopMusic();
    ownsMusic.current = false;
  }, []);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      stopMusic();
    },
    [stopMusic],
  );

  const toggleSound = () => {
    const s = getSound();
    const next = !soundRef.current;
    s.unlock();
    if (next || !demo) s.setOn(next);
    soundRef.current = next;
    setSoundOn(next);
    if (next && state !== "closed") {
      startMusic();
      s.play("chime");
    }
    if (!next) stopMusic();
  };

  const scrollEl = useCallback(() => (scroller === "window" ? (document.scrollingElement as HTMLElement) : rootRef.current), [scroller]);

  const open = useCallback(() => {
    setState((s) => (s === "closed" ? "opening" : s));
  }, []);

  useEffect(() => {
    if (state !== "opening") return;
    sfx("tap");
    sfx("door", 150);
    sfx("door", 380, 0.9);
    sfx("chime", 1000);
    sfx("sparkle", 1250);
    const m = window.setTimeout(startMusic, 900);
    const t = window.setTimeout(() => setState("open"), 2100);
    return () => {
      clearTimeout(t);
      clearTimeout(m);
    };
  }, [state, sfx, startMusic]);

  useEffect(() => {
    onOpenChange?.(state !== "closed");
  }, [state, onOpenChange]);

  useEffect(() => {
    if (scroller !== "window") return;
    document.documentElement.style.overflow = state === "closed" ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [scroller, state]);

  // Sections come alive as they scroll into view.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || state === "closed") return;
    const opts = { root: scroller === "self" ? root : null };
    const reveal = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("seen")), { ...opts, threshold: 0.15 });
    root.querySelectorAll<HTMLElement>(".rv").forEach((el) => reveal.observe(el));
    const moments = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          el.classList.add("on");
          const key = el.dataset.moment ?? (el.dataset.event ? `event-${el.dataset.event}` : "");
          if (!key || played.current.has(key)) return;
          played.current.add(key);
          if (el.dataset.event) sfx("light", 0, 1 + Number(el.dataset.event) * 0.12);
          else MOMENT_SOUND[key]?.forEach(([n, d, p]) => sfx(n, d, p));
        }),
      { ...opts, threshold: 0.4 },
    );
    root.querySelectorAll<HTMLElement>("[data-moment], .gz-event").forEach((el) => moments.observe(el));
    return () => {
      reveal.disconnect();
      moments.disconnect();
    };
  }, [state, scroller, data, sfx, rsvpSent, resetKey]);

  const sendRsvp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (rsvpSent || sending) return;
    const chosen = ids.filter((_, i) => going[i] !== false);
    const coming = attending && chosen.length > 0;
    if (onRsvp) {
      if (!guestName && !rName.trim()) return setRError("Please write your name.");
      setSending(true);
      setRError("");
      const res = await onRsvp({ name: rName, attending: coming, events: coming ? chosen : [], party: coming ? party : 0, message: rMsg });
      setSending(false);
      if (!res.ok) return setRError(res.error);
    }
    setAttending(coming);
    setRsvpSent(true);
    setEditing(false);
    sfx(coming ? "flutter" : "paper");
    sfx("chime", 900, coming ? 1.25 : 0.8);
  };

  const pressOpen = () => {
    if (state !== "closed") return;
    if (soundRef.current) getSound().unlock();
    setPressing(true);
    window.setTimeout(() => setPressing(false), 300);
    open();
  };

  useImperativeHandle(
    ref,
    () => ({
      open,
      reset: () => {
        timers.current.forEach(clearTimeout);
        timers.current = [];
        stopMusic();
        setState("closed");
        setRsvpSent(false);
        setEditing(!previous);
        played.current.clear();
        setResetKey((k) => k + 1);
        rootRef.current?.querySelectorAll(".seen, .on").forEach((el) => el.classList.remove("seen", "on"));
        const el = scrollEl();
        if (el) el.scrollTop = 0;
      },
      hold: (ms) =>
        new Promise<void>((resolve) => {
          setPressing(true);
          window.setTimeout(() => {
            setPressing(false);
            open();
            resolve();
          }, Math.min(ms, 500));
        }),
      scrollTo: (section: SectionId | "reveal", ms = 1100) =>
        new Promise<void>((resolve) => {
          const el = scrollEl();
          const target = rootRef.current?.querySelector<HTMLElement>(`[data-section="${section}"]`);
          if (!el || !target) return resolve();
          const from = el.scrollTop;
          const base = scroller === "self" ? rootRef.current!.getBoundingClientRect().top : 0;
          const to = Math.min(el.scrollHeight - el.clientHeight, Math.max(0, from + target.getBoundingClientRect().top - base));
          const start = performance.now();
          const step = (now: number) => {
            const p = Math.min(1, (now - start) / ms);
            el.scrollTop = from + (to - from) * ease(p);
            if (p < 1) requestAnimationFrame(step);
            else resolve();
          };
          requestAnimationFrame(step);
        }),
      rectOf: (selector) => rootRef.current?.querySelector(selector)?.getBoundingClientRect() ?? null,
      isOpen: () => state !== "closed",
    }),
    [open, scrollEl, scroller, state, stopMusic, previous],
  );

  // Shown inside another page (a demo or preview), the names are a sub-heading, not the page title.
  const Names = demo ? "h2" : "h1";
  const linkProps = demo ? { tabIndex: -1, onClick: (e: React.MouseEvent) => e.preventDefault() } : { target: "_blank", rel: "noreferrer" };
  const dear = guestName ? `Dear ${guestName},` : null;

  return (
    <div ref={rootRef} className={`exp gz inv-gulzaar exp-${scroller} is-${state}`}>
      {/* Opener: a pair of carved garden doors */}
      {state !== "open" && (
        <div className={`gz-gate ${pressing ? "is-pressing" : ""}`} aria-hidden={state !== "closed"}>
          <div className="gz-gate-glow" />
          <div className="gz-gate-frame">
            <GardenDoor side="l" />
            <GardenDoor side="r" />
            <div className="gz-gate-light" />
          </div>
          <button type="button" className="gz-plaque" onClick={pressOpen} aria-label="Tap to open the invitation">
            <span className="gz-plaque-mono">{initials(data)}</span>
            <span className="gz-plaque-text">Tap to open</span>
          </button>
          <p className="gz-gate-to">
            <span>You&apos;re invited</span>
            <small>{title}</small>
          </p>
          <button type="button" className="gz-skip" onClick={pressOpen} tabIndex={-1}>
            Skip intro
          </button>
        </div>
      )}

      {state !== "closed" && (
        <button type="button" className={`exp-sound ${soundOn ? "is-on" : ""}`} onClick={toggleSound} aria-label={soundOn ? "Mute music" : "Play music"} aria-pressed={soundOn}>
          <SoundIcon on={soundOn} />
          {!soundOn && <span>Sound</span>}
        </button>
      )}

      <div className="gz-petals" aria-hidden>
        <div>
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} style={{ left: `${(i * 41) % 100}%`, animationDelay: `${(i * 1.7) % 11}s`, animationDuration: `${11 + (i % 5) * 2}s`, ["--s" as string]: 0.6 + (i % 4) * 0.2 }} />
          ))}
        </div>
      </div>

      <div className="gz-body" key={resetKey}>
        {/* 1. Hero: names in the garden */}
        <section className="gz-hero moment" data-section="top" data-moment="top">
          <div className="gz-hero-inner" data-section="names">
            <p className="gz-hero-top rv">{data.hosts || "Together with their families"}</p>
            <Names className="gz-names rv">
              <span>{data.nameA || "Name"}</span>
              <span className="gz-amp">&amp;</span>
              <span>{data.nameB || "Name"}</span>
            </Names>
            <p className="gz-hero-sub rv">are getting married</p>
            {first && <span className="gz-pill rv">{formatDate(first.date)}</span>}
          </div>
          <GardenScene variant="hero" />
          {/* Silk curtains that draw apart once the doors have opened, then stay as a frame */}
          <div className="gz-drapes" aria-hidden>
            <span className="gz-sheet gz-sheet-l" />
            <span className="gz-sheet gz-sheet-r" />
            <img className="gz-drape gz-drape-l" src="/designs/gulzaar/curtain-left.webp" alt="" draggable={false} />
            <img className="gz-drape gz-drape-r" src="/designs/gulzaar/curtain-right.webp" alt="" draggable={false} />
            <img className="gz-valance" src="/designs/gulzaar/curtain-top.webp" alt="" draggable={false} />
          </div>
          <span className="gz-scroll" aria-hidden>
            <i />
          </span>
        </section>

        {/* 2. The invitation under an arch, with lanterns */}
        <section className="gz-letter moment" data-section="letter" data-moment="letter">
          <GzLantern className="ll" />
          <GzLantern className="lr" />
          <div className="gz-frame rv">
            <ArchCap className="big" />
            <RoseSpray className="gz-frame-roses" />
            <div className="gz-frame-body">
              {muslim ? (
                <p className="gz-bismillah" lang="ar" dir="rtl">
                  بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْم
                </p>
              ) : (
                <p className="gz-small-caps">With joy in our hearts</p>
              )}
              {dear && <p className="gz-dear">{dear}</p>}
              <p className="gz-lead">
                {muslim
                  ? "With the blessings of Allah and the duas of our elders, we request the honour of your presence at the wedding of"
                  : "Together with our families, we invite you to celebrate the wedding of"}
              </p>
              <Divider />
              <p className="gz-frame-name">{data.nameA || "Name"}</p>
              {data.familyA && <p className="gz-parent">son of {data.familyA}</p>}
              <p className="gz-frame-amp">&amp;</p>
              <p className="gz-frame-name">{data.nameB || "Name"}</p>
              {data.familyB && <p className="gz-parent">daughter of {data.familyB}</p>}
              <Divider />
              {data.message && <p className="gz-message">{data.message}</p>}
              {first && (
                <>
                  <p className="gz-frame-date">{formatDate(first.date)}</p>
                  <p className="gz-frame-venue">
                    {first.name} · {first.time}
                    {first.venue && (
                      <>
                        <br />
                        {first.venue}
                      </>
                    )}
                  </p>
                </>
              )}
            </div>
          </div>
        </section>

        {/* 3. Scratch the heart to reveal the date */}
        {first && (
          <section className="gz-reveal moment" data-section="reveal" data-moment="reveal">
            <Kicker small="Save the date" title="Scratch to Reveal" />
            <ScratchHeart key={resetKey} date={first.date} cal={calendarLink(first, title)} linkProps={linkProps} onReveal={() => { sfx("sparkle"); sfx("chime", 200, 1.3); }} onScratch={() => sfx("paper", 0, 1.6)} />
          </section>
        )}

        {/* 4. The celebrations along a path */}
        <section className="gz-events moment" data-section="events" data-moment="events">
          <Butterflies />
          <Kicker small="Join us for" title={data.events.length > 1 ? "The Celebrations" : "The Celebration"} />
          <ol className="gz-timeline">
            {data.events.map((ev, i) => {
              const cal = calendarLink(ev, title);
              const ur = urduName(ev.name);
              return (
                <li key={i} className={`gz-event ${i % 2 ? "right" : "left"}`} data-event={i}>
                  <span className="gz-dot" aria-hidden />
                  <div className="gz-card">
                    <ArchCap />
                    <div className="gz-card-body">
                      <EventIcon name={ev.name} />
                      <h3 className="gz-event-name">{ev.name}</h3>
                      {ur && (
                        <p className="gz-event-ur" lang="ur" dir="rtl">
                          {ur}
                        </p>
                      )}
                      <p className="gz-event-day">{weekday(ev.date)}</p>
                      <p className="gz-event-date">{shortDate(ev.date)}</p>
                      {ev.time && <p className="gz-event-line">{ev.time} onwards</p>}
                      {ev.venue && <p className="gz-event-line venue">{ev.venue}</p>}
                      <div className="gz-event-actions">
                        {ev.venue && (
                          <a className="gz-btn" data-action="map" href={mapLink(ev.venue)} {...linkProps}>
                            View on map
                          </a>
                        )}
                        {cal && (
                          <a className="gz-btn ghost" data-action="calendar" href={cal} {...linkProps}>
                            Save
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* 5. Countdown in four little arches */}
        {first && (
          <section className="gz-count moment" data-section="countdown" data-moment="countdown">
            <Kicker small="Counting down to" title="Our Forever" />
            <div className="gz-count-frame rv">
              <RoseSpray className="tl" />
              <RoseSpray className="tr" flip />
              <Countdown date={first.date} time={first.time} />
              <RoseSpray className="bl" />
              <RoseSpray className="br" flip />
            </div>
            <p className="gz-count-note rv">until the {first.name.toLowerCase()}</p>
          </section>
        )}

        {/* Our Moments: the couple's photos */}
        {data.photos && data.photos.length > 0 && (
          <section className="gz-moments moment" data-section="moments" data-moment="moments">
            <Kicker small="Our story" title="Our Moments" />
            <Gallery photos={data.photos} onTurn={() => sfx("paper", 0, 1.3)} />
          </section>
        )}

        {/* 6. RSVP */}
        {rsvp && (
          <section className="gz-rsvp moment" data-section="rsvp" data-moment="rsvp">
            <Kicker small="Kindly reply" title={guestName ? `${guestName}, will you join us?` : "Will You Join Us?"} />
            <div className="gz-rsvp-card rv">
              <ArchCap />
              <div className="gz-rsvp-body">
                {rsvpSent ? (
                  <div className="gz-done">
                    <Rose size={54} />
                    <p className="gz-done-title">{attending ? "Shukriya!" : "We'll miss you"}</p>
                    <p>{attending ? "Your reply is on its way to the families." : "Thank you for letting us know. Your duas mean a lot to us."}</p>
                    {onRsvp && guestName && (
                      <button type="button" className="gz-link" onClick={() => { setRsvpSent(false); setEditing(true); }}>
                        Change my reply
                      </button>
                    )}
                  </div>
                ) : !editing && previous ? (
                  <div className="gz-done">
                    <p className="gz-done-title small">{previous.attending ? "You're coming!" : "You replied"}</p>
                    <p>
                      {previous.attending
                        ? `${previous.party} ${previous.party === 1 ? "guest" : "guests"} · ${data.events.filter((_, i) => previous.events.includes(ids[i])).map((e) => e.name).join(", ")}`
                        : "You let us know you can't make it."}
                    </p>
                    <button type="button" className="gz-link" onClick={() => setEditing(true)}>
                      Change my reply
                    </button>
                  </div>
                ) : (
                  <form className="gz-form" onSubmit={sendRsvp}>
                    <p className="gz-form-lead">We would love to celebrate with you</p>
                    {onRsvp && !guestName && (
                      <label>
                        <span>Your name</span>
                        <input value={rName} onChange={(e) => setRName(e.target.value)} placeholder="Full name" maxLength={80} />
                      </label>
                    )}
                    <div className="gz-choice" role="radiogroup" aria-label="Your answer">
                      <button type="button" role="radio" aria-checked={attending} className={attending ? "on" : ""} onClick={() => { setAttending(true); sfx("tap"); }}>
                        Joyfully accept
                      </button>
                      <button type="button" role="radio" aria-checked={!attending} className={!attending ? "on" : ""} onClick={() => { setAttending(false); sfx("tap"); }}>
                        Regretfully decline
                      </button>
                    </div>
                    {attending && (
                      <>
                        {data.events.length > 1 && (
                          <div className="gz-chips" aria-label="Which events">
                            {data.events.map((ev, i) => (
                              <button
                                type="button"
                                key={i}
                                className={going[i] !== false ? "on" : ""}
                                aria-pressed={going[i] !== false}
                                onClick={() => {
                                  setGoing((g) => data.events.map((_, j) => (j === i ? g[j] === false : g[j] !== false)));
                                  sfx("tap");
                                }}
                              >
                                {ev.name}
                              </button>
                            ))}
                          </div>
                        )}
                        <div className="gz-party">
                          <span>Number of guests</span>
                          <div>
                            <button type="button" onClick={() => setParty((p) => Math.max(1, p - 1))} aria-label="Fewer guests">−</button>
                            <b>{party}</b>
                            <button type="button" onClick={() => setParty((p) => Math.min(20, p + 1))} aria-label="More guests">+</button>
                          </div>
                        </div>
                      </>
                    )}
                    {onRsvp && (
                      <label>
                        <span>A dua or message (optional)</span>
                        <textarea value={rMsg} onChange={(e) => setRMsg(e.target.value)} placeholder="Your wishes for the couple…" maxLength={500} rows={3} />
                      </label>
                    )}
                    {rError && <p className="gz-error">{rError}</p>}
                    <button type="submit" className="gz-send" data-action="rsvp-send" disabled={sending}>
                      {sending ? "Sending…" : "Send reply"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 7. Thank you, in the garden */}
        <section className="gz-closing moment" data-section="closing" data-moment="closing">
          <Butterflies />
          <Kicker small="With love & gratitude" title="Thank You" />
          {muslim && (
            <>
              <p className="gz-dua rv" lang="ar" dir="rtl">
                بَارَكَ اللّٰهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ
              </p>
              <p className="gz-dua-en rv">May Allah bless you both, and bring you together in goodness.</p>
            </>
          )}
          <p className="gz-closing-text rv">Your presence and your duas will make our day complete.</p>
          <Blessing guestName={guestName} onSend={onBlessing} demo={demo} muslim={muslim} onFly={() => sfx("rise")} />
          <p className="gz-closing-names rv">{title}</p>
          <p className="gz-closing-hosts rv">{data.hosts}</p>
          <GardenScene variant="footer" />
          <a className="gz-made" href="/" {...(demo ? linkProps : {})}>
            Made with {site.name}
          </a>
        </section>
      </div>
    </div>
  );
});

export default GulzaarExperience;

function Kicker({ small, title }: { small: string; title: string }) {
  return (
    <div className="gz-kicker rv">
      <small>{small}</small>
      <h2>{title}</h2>
      <Divider />
    </div>
  );
}

function Divider() {
  return (
    <svg className="gz-divider" viewBox="0 0 160 14" aria-hidden>
      <path d="M2 7 H62 M98 7 H158" stroke="currentColor" strokeWidth="0.8" />
      <path d="M80 1 L86 7 L80 13 L74 7Z" fill="currentColor" />
      <circle cx="68" cy="7" r="1.6" fill="currentColor" />
      <circle cx="92" cy="7" r="1.6" fill="currentColor" />
    </svg>
  );
}

const parse = (iso: string) => {
  const d = new Date(iso + "T00:00:00");
  return Number.isNaN(d.getTime()) ? null : d;
};
const weekday = (iso: string) => parse(iso)?.toLocaleDateString("en-GB", { weekday: "long" }) ?? "";
const shortDate = (iso: string) => parse(iso)?.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) ?? iso;

function parseTime(time: string): [number, number] {
  const m = time.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (!m) return [19, 0];
  let h = Number(m[1]);
  const ap = m[3]?.toLowerCase();
  if (ap === "pm" && h < 12) h += 12;
  if (ap === "am" && h === 12) h = 0;
  return [h, Number(m[2] ?? 0)];
}

function Countdown({ date, time }: { date: string; time: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const d = parse(date);
  if (!d) return <div className="gz-count-row" />;
  const [h, m] = parseTime(time);
  d.setHours(h, m, 0, 0);
  const diff = now === null ? 0 : Math.max(0, d.getTime() - now);
  const parts = [
    ["Days", Math.floor(diff / 86400000)],
    ["Hours", Math.floor(diff / 3600000) % 24],
    ["Minutes", Math.floor(diff / 60000) % 60],
    ["Seconds", Math.floor(diff / 1000) % 60],
  ] as const;
  return (
    <div className="gz-count-row" aria-label="Countdown to the first event">
      {parts.map(([label, value]) => (
        <span key={label} className="gz-window">
          <b key={now === null ? "x" : value}>{now === null ? "--" : String(value).padStart(2, "0")}</b>
          <small>{label}</small>
        </span>
      ))}
    </div>
  );
}

const HEART = "M100 178 C40 136 8 104 8 64 C8 34 30 12 58 12 C78 12 92 24 100 40 C108 24 122 12 142 12 C170 12 192 34 192 64 C192 104 160 136 100 178Z";

/** A sage heart covered in "foil". Scratching it with a finger (or mouse) uncovers the date. */
function ScratchHeart({
  date,
  cal,
  linkProps,
  onReveal,
  onScratch,
}: {
  date: string;
  cal: string | null;
  linkProps: Record<string, unknown>;
  onReveal: () => void;
  onScratch: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [started, setStarted] = useState(false);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const moves = useRef(0);
  const d = parse(date);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const { width, height } = c.getBoundingClientRect();
    c.width = Math.round(width * dpr);
    c.height = Math.round(height * dpr);
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    // Deep emerald foil: a soft light from the top left, darker at the edges
    const g = ctx.createRadialGradient(width * 0.38, height * 0.3, width * 0.05, width * 0.5, height * 0.55, width * 0.75);
    g.addColorStop(0, "#7f9873");
    g.addColorStop(0.45, "#5d7752");
    g.addColorStop(1, "#3d5435");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    // fine glitter, plus a few four-point sparkles
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = `rgba(255, 244, 214, ${0.08 + ((i * 37) % 40) / 100})`;
      ctx.beginPath();
      ctx.arc((((i * 73) % 1000) / 1000) * width, (((i * 151) % 1000) / 1000) * height, ((i % 3) + 1) * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    const star = (x: number, y: number, r: number) => {
      ctx.fillStyle = "rgba(255, 248, 228, 0.9)";
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.quadraticCurveTo(x, y, x, y + r);
      ctx.quadraticCurveTo(x, y, x - r, y);
      ctx.quadraticCurveTo(x, y, x, y - r);
      ctx.fill();
    };
    [[0.3, 0.32, 0.03], [0.66, 0.26, 0.022], [0.55, 0.58, 0.028], [0.36, 0.62, 0.018], [0.74, 0.46, 0.016], [0.48, 0.38, 0.014]].forEach(([x, y, r]) => star(x * width, y * height, r * width));
  }, []);

  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx || revealed) return;
    const r = c.getBoundingClientRect();
    const dpr = c.width / r.width;
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = r.width * 0.14;
    ctx.lineCap = "round";
    ctx.beginPath();
    const p = last.current ?? { x, y };
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();
    last.current = { x, y };
    if (!started) setStarted(true);
    moves.current++;
    if (moves.current % 6 === 0) onScratch();
    if (moves.current % 8 === 0) {
      const img = ctx.getImageData(0, 0, c.width, c.height).data;
      let clear = 0;
      let total = 0;
      for (let i = 3; i < img.length; i += 4 * 24) {
        total++;
        if (img[i] < 40) clear++;
      }
      if (clear / total > 0.42) {
        setRevealed(true);
        onReveal();
      }
    }
  };

  return (
    <div className="rv">
    <div className={`gz-heart ${revealed ? "is-revealed" : ""}`}>
      <svg className="gz-heart-outline" viewBox="0 0 200 190" aria-hidden>
        <path d={HEART} />
      </svg>
      <div className="gz-heart-inner">
        <div className="gz-heart-date" aria-label={d ? `The date: ${formatDate(date)}` : undefined}>
          <small>{d?.toLocaleDateString("en-GB", { weekday: "long" })}</small>
          <b>{d?.getDate()}</b>
          <span>{d?.toLocaleDateString("en-GB", { month: "long" })}</span>
          <small>{d?.getFullYear()}</small>
        </div>
        <canvas
          ref={canvasRef}
          className="gz-heart-foil"
          onPointerDown={(e) => {
            drawing.current = true;
            last.current = null;
            e.currentTarget.setPointerCapture(e.pointerId);
            scratch(e);
          }}
          onPointerMove={(e) => drawing.current && scratch(e)}
          onPointerUp={() => (drawing.current = false)}
          onPointerCancel={() => (drawing.current = false)}
          aria-hidden
        />
      </div>
      {revealed && (
        <div className="gz-burst" aria-hidden>
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} style={{ ["--a" as string]: `${i * 26}deg`, ["--d" as string]: `${40 + (i % 4) * 12}%` }} />
          ))}
        </div>
      )}
      <p className="gz-heart-hint">
        {revealed ? "We can't wait to celebrate with you" : started ? "Keep going…" : "Scratch the heart to reveal our date"}
        {revealed && cal && (
          <a className="gz-save-date" href={cal} {...linkProps}>
            <svg viewBox="0 0 24 24" aria-hidden>
              <rect x="3.5" y="5" width="17" height="15" rx="2" />
              <path d="M3.5 10h17M8 3v4M16 3v4" />
            </svg>
            Save the date
          </a>
        )}
        {!revealed && (
          <button type="button" className="gz-link" onClick={() => { setRevealed(true); onReveal(); }}>
            Show the date
          </button>
        )}
      </p>
    </div>
    </div>
  );
}

/** Photos in an arched frame: swipe or use the arrows, dots and thumbnails. */
function Gallery({ photos, onTurn }: { photos: { src: string; caption?: string }[]; onTurn: () => void }) {
  const [i, setI] = useState(0);
  const start = useRef<number | null>(null);
  const n = photos.length;
  const go = (to: number) => {
    const next = (to + n) % n;
    if (next !== i) onTurn();
    setI(next);
  };
  return (
    <div className="gz-gallery rv">
      <div className="gz-gal-frame">
        <div
          className="gz-gal-stage"
          onPointerDown={(e) => (start.current = e.clientX)}
          onPointerUp={(e) => {
            if (start.current === null) return;
            const dx = e.clientX - start.current;
            start.current = null;
            if (Math.abs(dx) > 30) go(i + (dx < 0 ? 1 : -1));
          }}
          onPointerCancel={() => (start.current = null)}
        >
          {photos.map((p, k) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={p.src} src={p.src} alt={p.caption || `Photo ${k + 1}`} className={k === i ? "on" : ""} loading={k < 2 ? "eager" : "lazy"} draggable={false} />
          ))}
        </div>
        {n > 1 && (
          <>
            <button type="button" className="gz-gal-arrow prev" onClick={() => go(i - 1)} aria-label="Previous photo">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <button type="button" className="gz-gal-arrow next" onClick={() => go(i + 1)} aria-label="Next photo">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </>
        )}
      </div>
      <p className="gz-gal-caption" aria-live="polite">{photos[i]?.caption || "\u00a0"}</p>
      {n > 1 && (
        <>
          <div className="gz-gal-dots">
            {photos.map((p, k) => (
              <button key={p.src} type="button" className={k === i ? "on" : ""} onClick={() => go(k)} aria-label={`Photo ${k + 1}`} />
            ))}
          </div>
          <div className="gz-gal-thumbs">
            {photos.map((p, k) => (
              <button key={p.src} type="button" className={k === i ? "on" : ""} onClick={() => go(k)} aria-label={`Show photo ${k + 1}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt="" loading="lazy" draggable={false} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** "Leave us a blessing": the guest writes a dua and a butterfly carries it up to the couple. */
function Blessing({
  guestName,
  onSend,
  demo,
  muslim,
  onFly,
}: {
  muslim: boolean;
  guestName?: string;
  onSend?: (b: { name: string; message: string }) => Promise<{ ok: true } | { ok: false; error: string }>;
  demo: boolean;
  onFly: () => void;
}) {
  const [openForm, setOpenForm] = useState(false);
  const [name, setName] = useState(guestName ?? "");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);
  const [flying, setFlying] = useState(false);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!name.trim()) return setErr("Please write your name.");
    if (msg.trim().length < 2) return setErr("Please write a few words.");
    setErr("");
    setBusy(true);
    const res = onSend ? await onSend({ name: name.trim(), message: msg.trim() }) : ({ ok: true } as const);
    setBusy(false);
    if (!res.ok) return setErr(res.error);
    setFlying(true);
    onFly();
    window.setTimeout(() => setSent(true), 2300);
  };

  return (
    <div className="gz-bless rv">
      {sent ? (
        <div className="gz-bless-done">
          <p className="gz-done-title small">{muslim ? "Jazak Allah khair" : "Thank you"}</p>
          <p>A butterfly carried your blessing up to us.</p>
          <button type="button" className="gz-link" onClick={() => { setSent(false); setFlying(false); setMsg(""); setOpenForm(true); }}>
            Send another
          </button>
        </div>
      ) : !openForm ? (
        <>
          <p className="gz-bless-ask">Leave us a blessing</p>
          <button type="button" className="gz-bless-btn" onClick={() => setOpenForm(true)} tabIndex={demo ? -1 : undefined}>
            <Fly />
            Send a blessing
          </button>
          <p className="gz-bless-note">A butterfly will carry it up to us</p>
        </>
      ) : (
        <form className={`gz-bless-form ${flying ? "is-flying" : ""}`} onSubmit={send}>
          <p className="gz-bless-ask">Your blessing for us</p>
          {!guestName && <input value={name} onChange={(e) => { setName(e.target.value); setErr(""); }} placeholder="Your name" maxLength={60} aria-label="Your name" />}
          <textarea value={msg} onChange={(e) => { setMsg(e.target.value); setErr(""); }} placeholder="May Allah bless you both…" rows={3} maxLength={500} aria-label="Your blessing" />
          {err && <p className="gz-error">{err}</p>}
          <button type="submit" className="gz-bless-btn" disabled={busy || flying}>
            <Fly />
            {busy ? "Sending…" : "Send a blessing"}
          </button>
          {flying && (
            <span className="gz-bless-fly" aria-hidden>
              <span className="gz-bless-note-card" />
              <Fly />
            </span>
          )}
        </form>
      )}
    </div>
  );
}

function Fly() {
  return (
    <svg className="gz-fly-icon" viewBox="0 0 40 32" aria-hidden>
      <g className="w" fill="currentColor" opacity="0.9">
        <path d="M20 16 C12 2 2 4 4 14 C5 19 12 19 20 16Z" />
        <path d="M20 17 C13 20 8 28 13 29 C17 30 19 23 20 17Z" />
      </g>
      <g className="w2" fill="currentColor" opacity="0.7">
        <path d="M20 16 C28 2 38 4 36 14 C35 19 28 19 20 16Z" />
        <path d="M20 17 C27 20 32 28 27 29 C23 30 21 23 20 17Z" />
      </g>
    </svg>
  );
}

/** A few soft butterflies drifting across a section. */
function Butterflies() {
  const flies = [
    { top: "18%", left: "-6%", x: "40cqw", t: "17s", d: "0s", c: "#e9b8b4" },
    { top: "55%", left: "-8%", x: "48cqw", t: "21s", d: "-7s", c: "#e8cfa0" },
    { top: "80%", left: "-4%", x: "36cqw", t: "19s", d: "-12s", c: "#d9a6b0" },
  ];
  return (
    <div className="gz-flies" aria-hidden>
      {flies.map((f, i) => (
        <span key={i} className="gz-fly" style={{ top: f.top, left: f.left, ["--x" as string]: f.x, ["--t" as string]: f.t, ["--d" as string]: f.d }}>
          <svg viewBox="0 0 40 32">
            <g className="w" fill={f.c} opacity="0.9">
              <path d="M20 16 C12 2 2 4 4 14 C5 19 12 19 20 16Z" />
              <path d="M20 17 C13 20 8 28 13 29 C17 30 19 23 20 17Z" />
            </g>
            <g className="w2" fill={f.c} opacity="0.75">
              <path d="M20 16 C28 2 38 4 36 14 C35 19 28 19 20 16Z" />
              <path d="M20 17 C27 20 32 28 27 29 C23 30 21 23 20 17Z" />
            </g>
            <path d="M20 10 L20 24" stroke="#8a6a5a" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </span>
      ))}
    </div>
  );
}

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      {on ? (
        <>
          <path className="wave w1" d="M15.5 9a4 4 0 0 1 0 6" />
          <path className="wave w2" d="M18 6.5a7.5 7.5 0 0 1 0 11" />
        </>
      ) : (
        <path d="M16 9.5l5 5M21 9.5l-5 5" />
      )}
    </svg>
  );
}
