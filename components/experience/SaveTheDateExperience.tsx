"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { ExperienceHandle, ExperienceProps } from "@/components/experience/InviteExperience";
import { calendarLink, mapLink } from "@/lib/calendar";
import { coupleTitle } from "@/lib/invite";
import { site } from "@/lib/site";
import { getSound } from "@/lib/sound";

/** The pictures for this design (AI-made for DawatBhejo), in public/designs/qufl. */
const ART = "/designs/qufl";

/**
 * "Qufl" save the date: one screen. A golden key turns in an ornate lock, the lock opens
 * in a burst of light, and a candle-lit hall under a chandelier shows the date.
 * The lock, key and hall are pictures; the motion, light and music are made in the browser.
 */
const SaveTheDateExperience = forwardRef<ExperienceHandle, ExperienceProps>(function SaveTheDateExperience(
  { data, scroller = "self", startOpen = false, demo = false, onOpenChange },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"closed" | "opening" | "open">(startOpen ? "open" : "closed");
  const [soundOn, setSoundOn] = useState(false);
  const soundRef = useRef(false);
  const ownsMusic = useRef(false);
  const timers = useRef<number[]>([]);

  const ev = data.events[0];
  const title = coupleTitle(data, false);
  const date = ev ? new Date(ev.date + "T00:00:00") : null;
  const valid = date && !Number.isNaN(date.getTime());
  const numeric = valid ? `${String(date!.getDate()).padStart(2, "0")} · ${String(date!.getMonth() + 1).padStart(2, "0")} · ${date!.getFullYear()}` : "";
  const long = valid ? date!.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
  const city = ev?.venue ? ev.venue.split(",").map((s) => s.trim()).filter(Boolean) : [];
  const cal = ev ? calendarLink(ev, title) : null;

  useEffect(() => {
    const on = demo ? false : getSound().on;
    soundRef.current = on;
    setSoundOn(on);
  }, [demo]);

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  const play = useCallback((name: Parameters<ReturnType<typeof getSound>["play"]>[0], pitch = 1) => {
    if (soundRef.current) getSound().play(name, { pitch });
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

  const open = useCallback(() => setState((s) => (s === "closed" ? "opening" : s)), []);

  // The key slides in (0–1.1s), turns (1.1–1.9s), the lock opens in light (1.9–3s).
  useEffect(() => {
    if (state !== "opening") return;
    play("tap");
    later(() => play("tick", 0.7), 1050);
    later(() => play("tick", 0.55), 1350);
    later(() => play("seal", 0.8), 1750);
    later(() => play("chime"), 2100);
    later(() => play("sparkle"), 2300);
    later(() => {
      if (!soundRef.current) return;
      getSound().startMusic("qufl");
      ownsMusic.current = true;
    }, 2200);
    later(() => setState("open"), 3200);
  }, [state, play]);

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

  const toggleSound = () => {
    const s = getSound();
    const next = !soundRef.current;
    s.unlock();
    if (next || !demo) s.setOn(next);
    soundRef.current = next;
    setSoundOn(next);
    if (next && state !== "closed") {
      s.startMusic("qufl");
      ownsMusic.current = true;
    }
    if (!next) stopMusic();
  };

  const unlock = () => {
    if (state !== "closed") return;
    if (soundRef.current) getSound().unlock();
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
      },
      hold: () =>
        new Promise<void>((resolve) => {
          open();
          resolve();
        }),
      scrollTo: () => Promise.resolve(),
      rectOf: (selector) => rootRef.current?.querySelector(selector)?.getBoundingClientRect() ?? null,
      isOpen: () => state !== "closed",
    }),
    [open, state, stopMusic],
  );

  // Shown inside another page (a demo or preview), the names are a sub-heading, not the page title.
  const Names = demo ? "h2" : "h1";
  const linkProps = demo ? { tabIndex: -1, onClick: (e: React.MouseEvent) => e.preventDefault() } : { target: "_blank", rel: "noreferrer" };

  return (
    <div ref={rootRef} className={`exp qf inv-qufl exp-${scroller} is-${state}`}>
      {/* The hall is always there; the lock sits on top until it opens. */}
      <div className="qf-hall" aria-hidden={state === "closed"}>
        <span className="qf-stage qf-hall-stage">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${ART}/hall.webp`} alt="" className="qf-hall-img" decoding="async" />
          <span className="qf-candle-glow" />
        </span>
        <span className="qf-hall-veil" />
        <div className="qf-motes" aria-hidden>
          {Array.from({ length: 18 }, (_, i) => (
            <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 59) % 100}%`, animationDelay: `${(i % 9) * 0.7}s` }} />
          ))}
        </div>
        <div className="qf-text">
          <p className="qf-kicker">Save the date</p>
          <Flourish />
          <Names className="qf-names">
            <span>{data.nameA || "Name"}</span>
            <span className="qf-amp">&amp;</span>
            <span>{data.nameB || "Name"}</span>
          </Names>
          {numeric && (
            <p className="qf-date" aria-label={long}>
              {numeric}
            </p>
          )}
          {ev?.venue && <p className="qf-venue">{city.length > 1 ? `${city.slice(0, -1).join(", ")} · ${city.at(-1)}` : ev.venue}</p>}
          <p className="qf-note">{data.message || "Formal invitation to follow"}</p>
          <div className="qf-actions">
            {cal && (
              <a className="qf-btn" href={cal} data-action="calendar" {...linkProps}>
                Add to calendar
              </a>
            )}
            {ev?.venue && (
              <a className="qf-btn ghost" href={mapLink(ev.venue)} data-action="map" {...linkProps}>
                Location
              </a>
            )}
          </div>
          {ev && <DaysLeft date={ev.date} />}
          {data.hosts && <p className="qf-hosts">{data.hosts}</p>}
        </div>
        <a className="qf-made" href="/" {...(demo ? linkProps : {})}>
          {site.name}
        </a>
      </div>

      {state !== "closed" && (
        <button type="button" className={`exp-sound ${soundOn ? "is-on" : ""}`} onClick={toggleSound} aria-label={soundOn ? "Mute music" : "Play music"} aria-pressed={soundOn}>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
            {soundOn ? <path className="wave w1" d="M15.5 9a4 4 0 0 1 0 6" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
          </svg>
        </button>
      )}

      {state !== "open" && (
        <button type="button" className="qf-lockscreen" onClick={unlock} aria-label="Tap to unlock the save the date">
          <span className="qf-stage qf-lock-stage">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${ART}/lock.webp`} alt="" className="qf-lock-img" fetchPriority="high" />
            <span className="qf-flash" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${ART}/key.webp`} alt="" className="qf-key" fetchPriority="high" />
          </span>
          <span className="qf-lock-names">{title.toUpperCase()}</span>
          <span className="qf-lock-hint">Tap to unlock</span>
        </button>
      )}
    </div>
  );
});

export default SaveTheDateExperience;

function DaysLeft({ date }: { date: string }) {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    const d = new Date(date + "T00:00:00").getTime();
    if (Number.isNaN(d)) return;
    setDays(Math.max(0, Math.ceil((d - Date.now()) / 86400000)));
  }, [date]);
  if (days === null) return null;
  return <p className="qf-days">{days === 0 ? "The day is here" : <><b>{days}</b> {days === 1 ? "day" : "days"} to go</>}</p>;
}

/** A small gold flourish under the kicker. */
function Flourish() {
  return (
    <svg className="qf-flourish" viewBox="0 0 200 20" aria-hidden>
      <path d="M10 10 H78 M122 10 H190" stroke="currentColor" strokeWidth="0.8" />
      <path d="M78 10 Q88 0 100 10 Q112 20 122 10 Q112 0 100 10 Q88 20 78 10Z" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="100" cy="10" r="2.2" fill="currentColor" />
    </svg>
  );
}
