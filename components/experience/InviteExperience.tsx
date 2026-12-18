"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Countdown, Decor, initials } from "@/components/Invitation";
import { calendarLink, mapLink } from "@/lib/calendar";
import { formatDate, type InviteData, type Theme } from "@/lib/designs";
import { coupleTitle } from "@/lib/invite";
import { site } from "@/lib/site";

export type SectionId = "top" | "names" | "events" | "countdown" | "closing";

export type ExperienceHandle = {
  /** Plays the opening animation. */
  open: () => void;
  /** Back to the closed envelope, scrolled to the top. */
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
  /** Real links are disabled inside marketing demos. */
  demo?: boolean;
  onOpenChange?: (open: boolean) => void;
};

const HOLD_MS = 900;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const InviteExperience = forwardRef<ExperienceHandle, Props>(function InviteExperience(
  { theme, data, scroller = "self", startOpen = false, demo = false, onOpenChange },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"closed" | "opening" | "open">(startOpen ? "open" : "closed");
  const [hold, setHold] = useState(0);
  const [nudge, setNudge] = useState(false);
  const holdRaf = useRef(0);
  const isBirthday = theme === "ghubbare";
  const title = coupleTitle(data, isBirthday);
  const first = data.events[0];

  const scrollEl = useCallback(
    () => (scroller === "window" ? (document.scrollingElement as HTMLElement) : rootRef.current),
    [scroller],
  );

  const open = useCallback(() => {
    setState((s) => (s === "closed" ? "opening" : s));
  }, []);

  useEffect(() => {
    if (state !== "opening") return;
    const t = setTimeout(() => setState("open"), 1500);
    return () => clearTimeout(t);
  }, [state]);

  useEffect(() => {
    onOpenChange?.(state !== "closed");
  }, [state, onOpenChange]);

  // On the guest page, keep the page still until the envelope is opened.
  useEffect(() => {
    if (scroller !== "window") return;
    document.documentElement.style.overflow = state === "closed" ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [scroller, state]);

  // Reveal sections as they scroll into view.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || state === "closed") return;
    const els = root.querySelectorAll<HTMLElement>(".rv");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("seen")),
      { root: scroller === "self" ? root : null, threshold: 0.2 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [state, scroller, data]);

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

  useImperativeHandle(
    ref,
    () => ({
      open,
      reset: () => {
        cancelAnimationFrame(holdRaf.current);
        setHold(0);
        setState("closed");
        rootRef.current?.querySelectorAll(".rv.seen").forEach((el) => el.classList.remove("seen"));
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
    [open, animateHold, scrollEl, scroller, state],
  );

  const linkProps = demo ? { tabIndex: -1, onClick: (e: React.MouseEvent) => e.preventDefault() } : { target: "_blank", rel: "noreferrer" };

  return (
    <div
      ref={rootRef}
      className={`exp inv-${theme} exp-${scroller} is-${state}`}
      style={{ ["--hold" as string]: hold }}
    >
      {/* Envelope */}
      {state !== "open" && (
        <div className="env" aria-hidden={state !== "closed"}>
          <div className="env-paper" />
          <div className="env-flap" />
          <p className="env-to">
            <span>You&apos;re invited</span>
            <small>{title}</small>
          </p>
          <button
            type="button"
            className={`env-seal ${nudge ? "nudge" : ""}`}
            aria-label="Press and hold the seal to open the invitation"
            onPointerDown={(e) => {
              (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
              animateHold(HOLD_MS);
            }}
            onPointerUp={cancelHold}
            onPointerCancel={cancelHold}
            onPointerLeave={cancelHold}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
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
          <p className="env-hint">{nudge ? "Keep holding…" : "Press & hold the seal"}</p>
        </div>
      )}

      {/* Card content */}
      <div className="exp-body">
        <section className="exp-hero" data-section="top">
          <Decor theme={theme} />
          <div className="exp-hero-inner" data-section="names">
            {data.wording === "muslim" && !isBirthday && (
              <p className="inv-bismillah rv" lang="ur" dir="rtl">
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
              <h2 className="inv-names rv">
                {data.nameA || "Name"}
                <span className="inv-age">turns {data.age ?? 1}!</span>
              </h2>
            ) : (
              <h2 className="inv-names rv">
                {data.nameA || "Name"}
                <span className="inv-amp">&amp;</span>
                {data.nameB || "Name"}
              </h2>
            )}
            {first && <p className="exp-date rv">{formatDate(first.date)}</p>}
          </div>
          <span className="exp-scroll" aria-hidden>
            Scroll
            <i />
          </span>
        </section>

        <section className="exp-events" data-section="events">
          <p className="exp-kicker rv">{isBirthday ? "The party" : data.events.length > 1 ? "The celebrations" : "The celebration"}</p>
          <ul>
            {data.events.map((ev, i) => {
              const cal = calendarLink(ev, title);
              return (
                <li key={i} className="exp-event rv" data-event={i}>
                  <span className="exp-event-name">{ev.name}</span>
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

        {first && (
          <section className="exp-count" data-section="countdown">
            <p className="exp-kicker rv">Counting down to {first.name}</p>
            <div className="rv">
              <Countdown date={first.date} time={first.time} />
            </div>
          </section>
        )}

        <section className="exp-closing" data-section="closing">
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

export default InviteExperience;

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
