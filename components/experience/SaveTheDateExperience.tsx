"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { ExperienceHandle, ExperienceProps } from "@/components/experience/InviteExperience";
import { calendarLink, mapLink } from "@/lib/calendar";
import { coupleTitle } from "@/lib/invite";
import { site } from "@/lib/site";
import { getSound } from "@/lib/sound";

/**
 * "Qufl" save the date: one screen. A golden key turns in an ornate lock, the lock opens
 * in a burst of light, and a candle-lit hall under a chandelier shows the date.
 * All art is drawn here in SVG; the music is synthesised in the browser.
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

  const linkProps = demo ? { tabIndex: -1, onClick: (e: React.MouseEvent) => e.preventDefault() } : { target: "_blank", rel: "noreferrer" };

  return (
    <div ref={rootRef} className={`exp qf inv-qufl exp-${scroller} is-${state}`}>
      {/* The hall is always there; the lock sits on top until it opens. */}
      <div className="qf-hall" aria-hidden={state === "closed"}>
        <Hall />
        <div className="qf-motes" aria-hidden>
          {Array.from({ length: 18 }, (_, i) => (
            <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 59) % 100}%`, animationDelay: `${(i % 9) * 0.7}s` }} />
          ))}
        </div>
        <div className="qf-text">
          <p className="qf-kicker">Save the date</p>
          <Flourish />
          <h1 className="qf-names">
            <span>{data.nameA || "Name"}</span>
            <span className="qf-amp">&amp;</span>
            <span>{data.nameB || "Name"}</span>
          </h1>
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
          <span className="qf-paper" />
          <span className="qf-lock">
            <Escutcheon />
            <span className="qf-flash" />
          </span>
          <span className="qf-key">
            <Key />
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

const GOLD_STOPS = (
  <>
    <stop offset="0" stopColor="#f6e2b0" />
    <stop offset="0.35" stopColor="#d6ad66" />
    <stop offset="0.7" stopColor="#a87a3c" />
    <stop offset="1" stopColor="#e5c487" />
  </>
);

/** An ornate gold escutcheon (the plate around a keyhole), drawn with scrolls and leaves. */
function Escutcheon() {
  const scroll = (
    <g fill="none" stroke="url(#qfGold)" strokeWidth="5" strokeLinecap="round">
      <path d="M100 18 C78 30 70 52 82 66 C92 78 110 70 104 58 C99 50 88 56 92 62" />
      <path d="M66 76 C40 82 30 110 40 132 C48 150 70 148 70 132 C70 120 56 122 58 132" />
      <path d="M44 160 C26 178 30 208 52 222 C66 230 80 220 74 208 C70 200 60 204 62 210" />
      <path d="M58 238 C56 262 74 282 100 290" />
    </g>
  );
  const leaves = (
    <g fill="url(#qfGold)" stroke="#8c6430" strokeWidth="0.6">
      {[[74, 40, -30], [54, 100, -60], [34, 168, -100], [46, 250, -140], [86, 92, 20], [62, 196, -20]].map(([x, y, r], i) => (
        <path key={i} d="M0 0 Q9 -12 20 -2 Q9 7 0 0Z" transform={`translate(${x} ${y}) rotate(${r})`} />
      ))}
      {[[100, 10], [28, 146], [40, 232]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4.5" />
      ))}
    </g>
  );
  return (
    <svg className="qf-escutcheon" viewBox="0 0 200 300" aria-hidden>
      <defs>
        <linearGradient id="qfGold" x1="0" y1="0" x2="1" y2="1">
          {GOLD_STOPS}
        </linearGradient>
        <filter id="qfEmboss" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#6b4a1e" floodOpacity="0.45" />
        </filter>
      </defs>
      <g filter="url(#qfEmboss)">
        {scroll}
        {leaves}
        <g transform="translate(200 0) scale(-1 1)">
          {scroll}
          {leaves}
        </g>
        <path d="M100 52 C130 52 150 92 150 150 C150 208 130 248 100 248 C70 248 50 208 50 150 C50 92 70 52 100 52Z" fill="none" stroke="url(#qfGold)" strokeWidth="6" />
        <path d="M100 68 C122 68 138 102 138 150 C138 198 122 232 100 232 C78 232 62 198 62 150 C62 102 78 68 100 68Z" fill="#efe4d2" stroke="url(#qfGold)" strokeWidth="2.5" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <circle key={i} cx={100 + Math.cos(a) * 32} cy={150 + Math.sin(a) * 66} r="2.4" fill="url(#qfGold)" />;
        })}
        {/* the keyhole */}
        <path className="qf-hole" d="M100 118 a15 15 0 0 1 9 27 l7 37 h-32 l7 -37 a15 15 0 0 1 9 -27Z" fill="#3a2a1a" stroke="url(#qfGold)" strokeWidth="3" />
      </g>
    </svg>
  );
}

/** An antique key with a trefoil bow. */
function Key() {
  return (
    <svg viewBox="0 0 220 70" aria-hidden>
      <defs>
        <linearGradient id="qfKey" x1="0" y1="0" x2="0" y2="1">
          {GOLD_STOPS}
        </linearGradient>
      </defs>
      <g fill="url(#qfKey)" stroke="#8c6430" strokeWidth="1" style={{ filter: "drop-shadow(0 3px 3px rgba(90,60,20,.4))" }}>
        <circle cx="30" cy="22" r="13" />
        <circle cx="30" cy="48" r="13" />
        <circle cx="12" cy="35" r="13" />
        <circle cx="26" cy="35" r="9" fill="#f3ece2" />
        <rect x="40" y="31" width="14" height="8" rx="3" />
        <rect x="52" y="32" width="128" height="6" rx="3" />
        <rect x="70" y="29" width="5" height="12" rx="2" />
        <path d="M168 38 h14 v18 h-6 v-6 h-4 v8 h-4 z" />
        <path d="M184 38 h8 v12 h-8z" />
      </g>
    </svg>
  );
}

/** A hall of arches with a chandelier, painted in pale cream and gold. */
function Hall() {
  return (
    <svg className="qf-hall-art" viewBox="0 0 400 860" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id="qfGlow" cx="50%" cy="34%" r="60%">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="0.5" stopColor="#f3e9da" />
          <stop offset="1" stopColor="#e4d6c2" />
        </radialGradient>
        <linearGradient id="qfFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9ddcb" />
          <stop offset="1" stopColor="#f6efe4" />
        </linearGradient>
        <linearGradient id="qfCol" x1="0" x2="1">
          <stop offset="0" stopColor="#efe5d6" />
          <stop offset="0.5" stopColor="#fbf6ee" />
          <stop offset="1" stopColor="#e2d4c0" />
        </linearGradient>
        <radialGradient id="qfFlame" cx="50%" cy="70%" r="60%">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.5" stopColor="#ffe3a1" />
          <stop offset="1" stopColor="#f2a43a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="860" fill="url(#qfGlow)" />
      {/* far arches */}
      <g fill="none" stroke="#e2d3bd" strokeWidth="2">
        <path d="M120 640 V300 Q120 200 200 170 Q280 200 280 300 V640" />
        <path d="M140 640 V306 Q140 220 200 194 Q260 220 260 306 V640" opacity="0.6" />
      </g>
      {/* side arches and columns */}
      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(400 0) scale(-1 1)" : undefined}>
          <path d="M-40 700 V220 Q-40 90 70 40" fill="none" stroke="#dccab1" strokeWidth="3" />
          <path d="M-20 700 V230 Q-20 110 80 64" fill="none" stroke="#e7d9c4" strokeWidth="2" />
          <rect x="8" y="260" width="34" height="440" fill="url(#qfCol)" stroke="#d9c7ad" />
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d={`M${15 + k * 7} 268 V692`} stroke="#e3d3bd" strokeWidth="1" />
          ))}
          <path d="M0 246 h50 l-4 14 h-42z" fill="#efe3d2" stroke="#d4bf9f" />
          <path d="M2 236 q6 -12 14 0 q6 -12 12 0 q6 -12 12 0 q6 -12 10 0" fill="none" stroke="#cdb48d" strokeWidth="1.5" />
          <path d="M0 700 h50 v14 h-50z" fill="#efe3d2" stroke="#d4bf9f" />
        </g>
      ))}
      {/* floor with reflection */}
      <path d="M0 714 H400 V860 H0Z" fill="url(#qfFloor)" />
      <ellipse cx="200" cy="740" rx="120" ry="14" fill="#fff" opacity="0.45" />
      {/* the chandelier */}
      <g transform="translate(0 -70)">
      <g className="qf-chandelier">
        <path d="M200 0 V120" stroke="#c8a36a" strokeWidth="2" />
        <circle cx="200" cy="126" r="7" fill="#d8b77a" />
        <path d="M200 130 V230" stroke="#c8a36a" strokeWidth="3" />
        <ellipse cx="200" cy="232" rx="20" ry="8" fill="#d8b77a" />
        {[[-1, 1], [1, 1], [-1, 0.6], [1, 0.6]].map(([dir, s], i) => (
          <path key={i} d={`M200 226 Q${200 + dir * 60 * s} 210 ${200 + dir * 92 * s} 250 Q${200 + dir * 100 * s} 272 ${200 + dir * 104 * s} 260`} fill="none" stroke="#c8a36a" strokeWidth="2.5" />
        ))}
        {/* crystal swags */}
        <g fill="none" stroke="#e8dcc8" strokeWidth="1.2" strokeDasharray="1 4" strokeLinecap="round">
          <path d="M110 262 Q155 320 200 290 Q245 320 290 262" />
          <path d="M136 256 Q168 300 200 278 Q232 300 264 256" />
          <path d="M150 300 Q200 370 250 300" />
        </g>
        {/* crystal drops */}
        <g className="qf-crystals">
          {[118, 150, 182, 218, 250, 282, 160, 200, 240].map((x, i) => (
            <path key={i} d={`M${x} ${i > 5 ? 330 : 280} l4 10 l-4 10 l-4 -10z`} fill="#fff" stroke="#e2d2b6" strokeWidth="0.6" style={{ animationDelay: `${i * 0.3}s` }} />
          ))}
          <path d="M200 380 l6 16 l-6 16 l-6 -16z" fill="#fff" stroke="#e2d2b6" />
        </g>
        {/* candles */}
        {[108, 136, 170, 230, 264, 292].map((x, i) => {
          const y = i === 0 || i === 5 ? 232 : i === 1 || i === 4 ? 214 : 196;
          return (
            <g key={x}>
              <rect x={x - 4} y={y} width="8" height="26" rx="2" fill="#fbf5ea" stroke="#e3d3b6" />
              <path d={`M${x - 8} ${y + 26} h16 l-3 6 h-10z`} fill="#d8b77a" />
              <ellipse className="qf-flame" cx={x} cy={y - 8} rx="4" ry="9" fill="url(#qfFlame)" style={{ animationDelay: `${i * 0.23}s` }} />
              <circle cx={x} cy={y - 6} r="22" fill="#fff2cf" opacity="0.18" />
            </g>
          );
        })}
      </g>
      </g>
    </svg>
  );
}
