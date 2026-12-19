"use client";

import { useEffect, useMemo, useState } from "react";
import { parseTime } from "@/components/Invitation";

/** Hanging lantern. Lights up when its moment is on screen (.on on a parent). */
export function Lantern({ className = "" }: { className?: string }) {
  return (
    <svg className={`lantern-svg ${className}`} viewBox="0 0 60 150" aria-hidden>
      <line x1="30" y1="0" x2="30" y2="34" className="ln-chain" />
      <path className="ln-cap" d="M18 40h24l-4-8H22z" />
      <circle cx="30" cy="30" r="3.5" className="ln-cap" />
      <path className="ln-body" d="M14 44h32l4 18-4 42H14l-4-42z" />
      <path className="ln-glass" d="M18 50h24l3 13-3 36H18l-3-36z" />
      <ellipse className="ln-flame" cx="30" cy="78" rx="5" ry="9" />
      <path className="ln-frame" d="M30 44v60M20 47l-3 52M40 47l3 52M12 62h36" />
      <path className="ln-cap" d="M12 104h36l-6 8H18z" />
      <path className="ln-cap" d="M26 112h8l-1 12h-6z" />
      <circle cx="30" cy="128" r="3" className="ln-cap" />
    </svg>
  );
}

/** A small clay diya with a flickering flame. */
export function Diya({ style }: { style?: React.CSSProperties }) {
  return (
    <svg className="diya" viewBox="0 0 60 44" style={style} aria-hidden>
      <ellipse className="diya-glow" cx="30" cy="12" rx="16" ry="14" />
      <path className="diya-flame" d="M30 2c4 7 6 10 6 14a6 6 0 0 1-12 0c0-4 2-7 6-14z" />
      <path className="diya-bowl" d="M4 24c8 2 44 2 52 0-3 10-13 16-26 16S7 34 4 24z" />
      <path className="diya-rim" d="M4 24c8 2 44 2 52 0" />
    </svg>
  );
}

/** The bird that carries the RSVP away. */
export function Bird() {
  return (
    <svg className="bird" viewBox="0 0 80 50" aria-hidden>
      <path className="bird-wing w2" d="M40 24C34 10 22 4 8 6c10 6 18 12 24 20z" />
      <path className="bird-body" d="M14 30c10-6 30-10 44-6l12-6-4 10c-6 10-22 14-36 12-6-1-12-4-16-10z" />
      <circle cx="62" cy="24" r="1.6" className="bird-eye" />
      <path className="bird-wing w1" d="M38 26C36 12 44 2 58 0c-4 10-8 18-12 26z" />
      <path className="bird-scroll" d="M30 36h12v6H30z" />
    </svg>
  );
}

/** Rotating eight-point star dial behind the countdown. */
export function StarDial() {
  return (
    <svg className="star-dial" viewBox="0 0 200 200" aria-hidden>
      <g className="dial-outer">
        <circle cx="100" cy="100" r="96" />
        {Array.from({ length: 48 }, (_, i) => (
          <line key={i} x1="100" y1="6" x2="100" y2={i % 4 === 0 ? 16 : 11} transform={`rotate(${i * 7.5} 100 100)`} />
        ))}
      </g>
      <g className="dial-inner">
        <rect x="45" y="45" width="110" height="110" />
        <rect x="45" y="45" width="110" height="110" transform="rotate(45 100 100)" />
        <circle cx="100" cy="100" r="40" />
      </g>
    </svg>
  );
}

/** Points of light that drift upward. Positions are fixed so server and browser agree. */
export function Sparks({ n = 14 }: { n?: number }) {
  return (
    <div className="sparks" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37 + 11) % 100}%`,
            animationDelay: `${((i * 0.73) % 5).toFixed(2)}s`,
            animationDuration: `${5 + ((i * 1.3) % 4)}s`,
            ["--s" as string]: `${0.6 + ((i * 7) % 10) / 10}`,
          }}
        />
      ))}
    </div>
  );
}

export function Confetti({ n = 26 }: { n?: number }) {
  return (
    <div className="confetti" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 41 + 7) % 100}%`,
            animationDelay: `${((i * 0.37) % 3).toFixed(2)}s`,
            animationDuration: `${3 + ((i * 0.9) % 3)}s`,
            ["--c" as string]: ["#ff7a59", "#ffd166", "#06d6a0", "#4cc9f0", "#f72585"][i % 5],
          }}
        />
      ))}
    </div>
  );
}

/** Countdown whose digits flip as they change. */
export function FlipCountdown({ date, time }: { date: string; time: string }) {
  const target = useMemo(() => {
    const [h, m] = parseTime(time);
    const d = new Date(date + "T00:00:00");
    d.setHours(h, m, 0, 0);
    return d.getTime();
  }, [date, time]);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now === null || Number.isNaN(target)) return <div className="flip-count" />;
  const diff = Math.max(0, target - now);
  const parts = [
    ["Days", Math.floor(diff / 86400000)],
    ["Hours", Math.floor(diff / 3600000) % 24],
    ["Minutes", Math.floor(diff / 60000) % 60],
    ["Seconds", Math.floor(diff / 1000) % 60],
  ] as const;
  return (
    <div className="flip-count" aria-label="Countdown to the first event">
      {parts.map(([label, value]) => (
        <span key={label} className="flip-unit">
          <b key={value}>{String(value).padStart(2, "0")}</b>
          <small>{label}</small>
        </span>
      ))}
    </div>
  );
}

/** One carved door panel for the doors opener. */
export function DoorPanel({ side }: { side: "l" | "r" }) {
  return (
    <div className={`door door-${side}`}>
      <svg viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden>
        <path className="door-arch" d="M14 290V96c0-30 16-50 36-66 20 16 36 36 36 66v194z" />
        <path className="door-arch thin" d="M22 282V100c0-26 13-42 28-56 15 14 28 30 28 56v182z" />
        <path className="door-line" d="M22 170h56M22 226h56" />
        <g className="door-star" transform="translate(50 132)">
          <rect x="-9" y="-9" width="18" height="18" />
          <rect x="-9" y="-9" width="18" height="18" transform="rotate(45)" />
        </g>
        <g className="door-star small" transform="translate(50 198)">
          <rect x="-6" y="-6" width="12" height="12" />
          <rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" />
        </g>
        <g className="door-star small" transform="translate(50 254)">
          <rect x="-6" y="-6" width="12" height="12" />
          <rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" />
        </g>
      </svg>
      <span className="door-ring" />
    </div>
  );
}
