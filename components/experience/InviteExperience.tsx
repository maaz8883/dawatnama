"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Decor, initials } from "@/components/Invitation";
import SaveTheDateExperience from "@/components/experience/SaveTheDateExperience";
import GulzaarExperience from "@/components/experience/GulzaarExperience";
import { Bird, Confetti, Diya, DoorPanel, FlipCountdown, Lantern, Sparks, StarDial } from "@/components/experience/scenes";
import { calendarLink, mapLink } from "@/lib/calendar";
import CardExperience from "@/components/cards/CardExperience";
import { cardSlugOf, formatDate, type InviteData, type Theme } from "@/lib/designs";
import type { Reply, RsvpInput } from "@/lib/guests";
import { coupleTitle, eventKeys } from "@/lib/invite";
import { site } from "@/lib/site";
import { getSound, type Sfx } from "@/lib/sound";
import { urduName } from "@/lib/urdu";

export type SectionId = "top" | "names" | "letter" | "families" | "events" | "countdown" | "rsvp" | "closing";

export type ExperienceHandle = {
  /** Plays the opening animation. */
  open: () => void;
  /** Back to the closed opener, scrolled to the top, every moment replayable. */
  reset: () => void;
  /** Animates the seal's hold ring from 0 to 1 over `ms`, then opens. */
  hold: (ms: number) => Promise<void>;
  scrollTo: (section: SectionId, ms?: number) => Promise<void>;
  /** The on-screen box of an element inside the card, for the demo finger. */
  rectOf: (selector: string) => DOMRect | null;
  isOpen: () => boolean;
};

type Props = {
  theme: Theme;
  data: InviteData;
  /** "self": the card scrolls inside its own box (phone mockups). "window": the page scrolls (guest page). */
  scroller?: "self" | "window";
  startOpen?: boolean;
  /** Real links are disabled inside marketing demos, and sound starts muted. */
  demo?: boolean;
  /** Shows the RSVP moment. Without `onRsvp` it is a demo that stores nothing. */
  rsvp?: boolean;
  /** Saves a reply (guest page). */
  onRsvp?: (reply: RsvpInput) => Promise<{ ok: true } | { ok: false; error: string }>;
  /** Saves a blessing (guest page, designs that offer one). */
  onBlessing?: (b: { name: string; message: string }) => Promise<{ ok: true } | { ok: false; error: string }>;
  /** Keys of `data.events` (they stay the same when the list is filtered for a guest). */
  eventIds?: string[];
  /** This guest's earlier reply, if any. */
  previous?: Reply | null;
  /** Name on the letter, from a per-guest link. */
  guestName?: string;
  onOpenChange?: (open: boolean) => void;
};

const HOLD_MS = 900;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** How each design opens. */
const OPENER: Record<Theme, "doors" | "envelope"> = {
  mehrab: "doors",
  sitara: "doors",
  gulposh: "envelope",
  saada: "envelope",
  ghubbare: "envelope",
  gulzaar: "doors",
  qufl: "doors",
};

/** The sound each moment makes the first time it comes on screen. */
const MOMENT_SOUND: Partial<Record<SectionId, [Sfx, number?, number?][]>> = {
  families: [["light", 0, 1], ["light", 650, 1.26]],
  countdown: [["drop", 0, 1], ["drop", 260, 1.2], ["drop", 520, 1.5]],
  closing: [["rise", 0]],
};

const ClassicExperience = forwardRef<ExperienceHandle, Props>(function ClassicExperience(
  { theme, data, scroller = "self", startOpen = false, demo = false, rsvp = false, onRsvp, eventIds, previous = null, guestName, onOpenChange },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"closed" | "opening" | "open">(startOpen ? "open" : "closed");
  const [hold, setHold] = useState(0);
  const [nudge, setNudge] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const ids = eventIds ?? eventKeys(data.events);
  const [rsvpSent, setRsvpSent] = useState(false);
  const [editing, setEditing] = useState(!previous);
  const [attending, setAttending] = useState(previous ? previous.attending : true);
  const [going, setGoing] = useState<boolean[]>(() =>
    ids.map((k) => (previous && previous.attending ? previous.events.includes(k) : true)),
  );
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
  const holdRaf = useRef(0);

  const isBirthday = theme === "ghubbare";
  const opener = OPENER[theme];
  const title = coupleTitle(data, isBirthday);
  const first = data.events[0];
  const showFamilies = !isBirthday && Boolean(data.familyA || data.familyB);

  // Guests get sound by default (unless they turned it off before). Demos start silent.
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
    getSound().startMusic(theme);
    ownsMusic.current = true;
  }, [theme]);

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

  const scrollEl = useCallback(
    () => (scroller === "window" ? (document.scrollingElement as HTMLElement) : rootRef.current),
    [scroller],
  );

  const open = useCallback(() => {
    setState((s) => (s === "closed" ? "opening" : s));
  }, []);

  useEffect(() => {
    if (state !== "opening") return;
    sfx("seal");
    sfx(opener === "doors" ? "door" : "whoosh", 250);
    sfx("chime", 1000);
    sfx("sparkle", 1300);
    const m = window.setTimeout(startMusic, 900);
    const t = window.setTimeout(() => setState("open"), opener === "doors" ? 1800 : 1500);
    return () => {
      clearTimeout(t);
      clearTimeout(m);
    };
  }, [state, opener, sfx, startMusic]);

  useEffect(() => {
    onOpenChange?.(state !== "closed");
  }, [state, onOpenChange]);

  // On the guest page, keep the page still until the invitation is opened.
  useEffect(() => {
    if (scroller !== "window") return;
    document.documentElement.style.overflow = state === "closed" ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [scroller, state]);

  // Moments come alive as they scroll into view: reveals, scene animations and their sounds.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || state === "closed") return;
    const opts = { root: scroller === "self" ? root : null };
    const reveal = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("seen")),
      { ...opts, threshold: 0.2 },
    );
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
          if (el.dataset.event) sfx("door", 0, 1 + Number(el.dataset.event) * 0.08);
          else MOMENT_SOUND[key as SectionId]?.forEach(([n, d, p]) => sfx(n, d, p));
        }),
      { ...opts, threshold: 0.45 },
    );
    root.querySelectorAll<HTMLElement>("[data-moment], .exp-event").forEach((el) => moments.observe(el));
    return () => {
      reveal.disconnect();
      moments.disconnect();
    };
  }, [state, scroller, data, sfx, letterOpen, rsvpSent]);

  const animateHold = useCallback(
    (ms: number) =>
      new Promise<void>((resolve) => {
        cancelAnimationFrame(holdRaf.current);
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / ms);
          setHold(p);
          if (p < 1) holdRaf.current = requestAnimationFrame(tick);
          else {
            open();
            resolve();
          }
        };
        holdRaf.current = requestAnimationFrame(tick);
      }),
    [open],
  );

  const cancelHold = () => {
    cancelAnimationFrame(holdRaf.current);
    if (hold > 0 && hold < 1) {
      setNudge(true);
      setTimeout(() => setNudge(false), 900);
    }
    setHold(0);
  };

  const openLetter = () => {
    if (letterOpen) return;
    setLetterOpen(true);
    sfx("paper");
    sfx("chime", 650, 1.5);
  };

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

  useImperativeHandle(
    ref,
    () => ({
      open,
      reset: () => {
        cancelAnimationFrame(holdRaf.current);
        timers.current.forEach(clearTimeout);
        timers.current = [];
        stopMusic();
        setHold(0);
        setState("closed");
        setLetterOpen(false);
        setRsvpSent(false);
        setEditing(!previous);
        played.current.clear();
        rootRef.current?.querySelectorAll(".seen, .on").forEach((el) => el.classList.remove("seen", "on"));
        const el = scrollEl();
        if (el) el.scrollTop = 0;
      },
      hold: animateHold,
      scrollTo: (section, ms = 1100) =>
        new Promise<void>((resolve) => {
          const el = scrollEl();
          const target = rootRef.current?.querySelector<HTMLElement>(`[data-section="${section}"]`);
          if (!el || !target) return resolve();
          const from = el.scrollTop;
          const base = scroller === "self" ? rootRef.current!.getBoundingClientRect().top : 0;
          const to = Math.min(
            el.scrollHeight - el.clientHeight,
            Math.max(0, from + target.getBoundingClientRect().top - base),
          );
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
    [open, animateHold, scrollEl, scroller, state, stopMusic],
  );

  const linkProps = demo ? { tabIndex: -1, onClick: (e: React.MouseEvent) => e.preventDefault() } : { target: "_blank", rel: "noreferrer" };
  const letterTo = guestName || (isBirthday ? "Our little guests" : "Family & Friends");
  const message =
    data.message ||
    (isBirthday
      ? `${data.nameA || "Our little one"} is turning ${data.age ?? 1}, and the party would not be the same without you. Come for the cake, stay for the fun!`
      : data.wording === "muslim"
        ? "With the blessings of Allah and the prayers of our elders, we are beginning a new chapter. Your presence and your duas would make our happiness complete."
        : "We are beginning a new chapter, and the people we love most would make it complete. We would be so happy to celebrate with you.");

  const sealButton = (
    <button
      type="button"
      className={`env-seal ${nudge ? "nudge" : ""}`}
      aria-label="Press and hold the seal to open the invitation"
      onPointerDown={(e) => {
        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
        if (soundRef.current) {
          getSound().unlock();
          getSound().play("hold");
        }
        animateHold(HOLD_MS);
      }}
      onPointerUp={cancelHold}
      onPointerCancel={cancelHold}
      onPointerLeave={cancelHold}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (soundRef.current) getSound().unlock();
          open();
        }
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <svg className="env-ring" viewBox="0 0 100 100" aria-hidden>
        <circle cx="50" cy="50" r="46" pathLength="1" />
      </svg>
      <span className="env-wax">
        <span>{initials(data)}</span>
      </span>
    </button>
  );

  return (
    <div
      ref={rootRef}
      className={`exp inv-${theme} exp-${scroller} is-${state} opener-${opener}`}
      style={{ ["--hold" as string]: hold }}
    >
      {/* Opener: an envelope, or a pair of carved doors */}
      {state !== "open" && (
        <div className={`env env-${opener}`} aria-hidden={state !== "closed"}>
          {opener === "envelope" ? (
            <>
              <div className="env-paper" />
              <div className="env-flap" />
            </>
          ) : (
            <>
              <div className="door-light" />
              <DoorPanel side="l" />
              <DoorPanel side="r" />
            </>
          )}
          <p className="env-to">
            <span>You&apos;re invited</span>
            <small>{title}</small>
          </p>
          {sealButton}
          <p className="env-hint">{nudge ? "Keep holding…" : "Press & hold the seal"}</p>
        </div>
      )}

      {state !== "closed" && (
        <button
          type="button"
          className={`exp-sound ${soundOn ? "is-on" : ""}`}
          onClick={toggleSound}
          aria-label={soundOn ? "Mute music" : "Play music"}
          aria-pressed={soundOn}
        >
          <SoundIcon on={soundOn} />
          {!soundOn && <span>Sound</span>}
        </button>
      )}

      <div className="exp-body">
        {/* 1-2. Names */}
        <section className="exp-hero moment" data-section="top" data-moment="top">
          <Decor theme={theme} />
          <Sparks />
          <div className="exp-hero-inner" data-section="names">
            {data.wording === "muslim" && !isBirthday && (
              <p className="inv-bismillah rv" lang="ar" dir="rtl">
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْم
              </p>
            )}
            <p className="inv-hosts rv">{data.hosts}</p>
            <p className="inv-lead rv">
              {isBirthday
                ? "invite you to celebrate"
                : data.wording === "muslim"
                  ? "request the honour of your presence at the wedding of"
                  : "invite you to celebrate the marriage of"}
            </p>
            {isBirthday ? (
              <h2 className="inv-names rv ink">
                {data.nameA || "Name"}
                <span className="inv-age">turns {data.age ?? 1}!</span>
              </h2>
            ) : (
              <h2 className="inv-names rv ink">
                <span>{data.nameA || "Name"}</span>
                <span className="inv-amp">&amp;</span>
                <span>{data.nameB || "Name"}</span>
              </h2>
            )}
            {first && <p className="exp-date rv">{formatDate(first.date)}</p>}
          </div>
          <span className="exp-scroll" aria-hidden>
            Scroll
            <i />
          </span>
        </section>

        {/* 3. A letter for the guest */}
        <section className="exp-letter moment" data-section="letter" data-moment="letter">
          <p className="exp-kicker rv">A letter for</p>
          <p className="letter-to rv">{letterTo}</p>
          <button
            type="button"
            className={`letter ${letterOpen ? "is-open" : ""}`}
            data-action="letter"
            onClick={openLetter}
            aria-expanded={letterOpen}
            aria-label={letterOpen ? "Your letter" : "Tap to open your letter"}
          >
            <span className="letter-back" />
            <span className="letter-paper">
              <span className="letter-dear">Dear {letterTo},</span>
              <span className="letter-msg">{message}</span>
              <span className="letter-sign">
                With love,
                <br />
                {data.hosts}
              </span>
            </span>
            <span className="letter-front" />
            <span className="letter-flap" />
            <span className="letter-dot">{initials(data)}</span>
          </button>
          <p className="letter-hint rv">{letterOpen ? "" : "Tap the envelope to open your letter"}</p>
        </section>

        {/* 4. The two families */}
        {showFamilies && (
          <section className="exp-families moment" data-section="families" data-moment="families">
            <p className="exp-kicker rv">Our families</p>
            <div className="lanterns">
              <Lantern className="la" />
              <svg className="thread" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden>
                <path d="M10 10 Q100 70 190 10" pathLength="1" />
              </svg>
              <Lantern className="lb" />
            </div>
            <div className="fam-names">
              <div className="fam fa">
                <small>The groom&apos;s family</small>
                <span>{data.familyA || "—"}</span>
              </div>
              <span className="fam-join" aria-hidden>
                ✦
              </span>
              <div className="fam fb">
                <small>The bride&apos;s family</small>
                <span>{data.familyB || "—"}</span>
              </div>
            </div>
            <p className="fam-line rv">joyfully invite you to share in their happiness</p>
          </section>
        )}

        {/* 5. The events, each behind its own pair of shutters */}
        <section className="exp-events moment" data-section="events" data-moment="events">
          <p className="exp-kicker rv">{isBirthday ? "The party" : data.events.length > 1 ? "The celebrations" : "The celebration"}</p>
          <ul>
            {data.events.map((ev, i) => {
              const cal = calendarLink(ev, title);
              const ur = urduName(ev.name);
              return (
                <li key={i} className="exp-event" data-event={i}>
                  <span className="shut shut-l" aria-hidden />
                  <span className="shut shut-r" aria-hidden />
                  <span className="exp-event-name">{ev.name}</span>
                  {ur && (
                    <span className="exp-event-ur" lang="ur" dir="rtl">
                      {ur}
                    </span>
                  )}
                  <span className="exp-event-date">{formatDate(ev.date)}</span>
                  <span className="exp-event-time">{ev.time}</span>
                  {ev.venue && <span className="exp-event-venue">{ev.venue}</span>}
                  <span className="exp-actions">
                    {ev.venue && (
                      <a className="exp-btn" data-action="map" href={mapLink(ev.venue)} {...linkProps}>
                        <PinIcon /> Directions
                      </a>
                    )}
                    {cal && (
                      <a className="exp-btn" data-action="calendar" href={cal} {...linkProps}>
                        <CalIcon /> Add to calendar
                      </a>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 6. The countdown */}
        {first && (
          <section className="exp-count moment" data-section="countdown" data-moment="countdown">
            <StarDial />
            <p className="exp-kicker rv">Counting down to {first.name}</p>
            <div className="rv">
              <FlipCountdown date={first.date} time={first.time} />
            </div>
          </section>
        )}

        {/* 7. RSVP */}
        {rsvp && (
          <section className={`exp-rsvp moment ${rsvpSent ? "is-sent" : ""}`} data-section="rsvp" data-moment="rsvp">
            <p className="exp-kicker rv">{guestName ? `${guestName}, will you join us?` : "Will you join us?"}</p>
            {rsvpSent ? (
              <div className="rsvp-done">
                {attending && <Bird />}
                <p className="rsvp-thanks">{attending ? "Shukriya!" : "We'll miss you"}</p>
                <p>
                  {attending
                    ? `Your reply is on its way to ${isBirthday ? "the family" : "the families"}.`
                    : "Thank you for letting us know. Your duas mean a lot to us."}
                </p>
                {onRsvp && guestName && (
                  <button type="button" className="link-btn" onClick={() => { setRsvpSent(false); setEditing(true); }}>
                    Change my reply
                  </button>
                )}
              </div>
            ) : !editing && previous ? (
              <div className="rsvp-done rsvp-prev rv">
                <p className="rsvp-thanks small">{previous.attending ? "You're coming!" : "You replied"}</p>
                <p>
                  {previous.attending
                    ? `${previous.party} ${previous.party === 1 ? "guest" : "guests"} · ${data.events
                        .filter((_, i) => previous.events.includes(ids[i]))
                        .map((e) => e.name)
                        .join(", ")}`
                    : "You let us know you can't make it."}
                </p>
                <button type="button" className="link-btn" onClick={() => setEditing(true)}>
                  Change my reply
                </button>
              </div>
            ) : (
              <form className="rsvp-form rv" onSubmit={sendRsvp}>
                <div className="rsvp-choice" role="radiogroup" aria-label="Your answer">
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
                      <div className="rsvp-events">
                        {data.events.map((ev, i) => (
                          <button
                            type="button"
                            key={i}
                            className={`rsvp-chip ${going[i] !== false ? "on" : ""}`}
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
                    <div className="rsvp-party">
                      <span>Guests</span>
                      <button type="button" onClick={() => setParty((p) => Math.max(1, p - 1))} aria-label="Fewer guests">
                        −
                      </button>
                      <b>{party}</b>
                      <button type="button" onClick={() => setParty((p) => Math.min(20, p + 1))} aria-label="More guests">
                        +
                      </button>
                    </div>
                  </>
                )}
                {onRsvp && !guestName && (
                  <input className="rsvp-input" value={rName} onChange={(e) => setRName(e.target.value)} placeholder="Your name" maxLength={80} aria-label="Your name" />
                )}
                {onRsvp && (
                  <textarea
                    className="rsvp-input"
                    value={rMsg}
                    onChange={(e) => setRMsg(e.target.value)}
                    placeholder={isBirthday ? "A birthday wish (optional)" : "A dua or a message for the couple (optional)"}
                    maxLength={500}
                    rows={3}
                    aria-label="Your message"
                  />
                )}
                {rError && <p className="rsvp-error">{rError}</p>}
                <button type="submit" className="rsvp-send" data-action="rsvp-send" disabled={sending}>
                  {sending ? "Sending…" : "Send my reply"}
                </button>
              </form>
            )}
          </section>
        )}

        {/* 8. Closing */}
        <section className="exp-closing moment" data-section="closing" data-moment="closing">
          {isBirthday ? <Confetti /> : (
            <div className="diyas" aria-hidden>
              {[0, 1, 2, 3, 4].map((i) => (
                <Diya key={i} style={{ ["--i" as string]: i }} />
              ))}
            </div>
          )}
          {data.wording === "muslim" && !isBirthday && (
            <>
              <p className="exp-dua rv" lang="ar" dir="rtl">
                بَارَكَ اللّٰهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ
              </p>
              <p className="exp-dua-en rv">May Allah bless you both, and bring you together in goodness.</p>
            </>
          )}
          <p className="exp-closing-text rv">
            {isBirthday ? "Come and make it a day to remember!" : "Your presence will make our day complete."}
          </p>
          <p className="exp-closing-hosts rv">{data.hosts}</p>
          <a className="exp-made rv" href="/" {...(demo ? linkProps : {})}>
            Made with {site.name}
          </a>
        </section>
      </div>
    </div>
  );
});

/** Picks the card engine for the design: Gulzaar has its own garden layout, the rest share the classic one. */
const InviteExperience = forwardRef<ExperienceHandle, Props>(function InviteExperience(props, ref) {
  const card = cardSlugOf(props.theme);
  if (card)
    return (
      <CardExperience
        slug={card}
        data={props.data}
        mode={props.scroller === "window" ? "fill" : "phone"}
        eventIds={props.eventIds}
        guestName={props.guestName}
        onRsvp={props.onRsvp}
        onBlessing={props.onBlessing}
      />
    );
  if (props.theme === "gulzaar") return <GulzaarExperience ref={ref} {...props} />;
  if (props.theme === "qufl") return <SaveTheDateExperience ref={ref} {...props} />;
  return <ClassicExperience ref={ref} {...props} />;
});

export default InviteExperience;
export type { Props as ExperienceProps };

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

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function CalIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}
