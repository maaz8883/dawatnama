"use client";

import { useEffect, useMemo, useState } from "react";
import { CARD_POSTERS } from "@/lib/card-posters";
import { cardSlugOf, formatDate, type InviteData, type Theme } from "@/lib/designs";

type Props = {
  theme: Theme;
  data: InviteData;
  /** Thumbnail mode: no envelope, no countdown, not interactive. */
  compact?: boolean;
  /** Skip the envelope and show the card straight away. */
  startOpen?: boolean;
};

export default function Invitation({ theme, data, compact = false, startOpen = false }: Props) {
  const [open, setOpen] = useState(compact || startOpen);
  const isBirthday = theme === "ghubbare";
  const card = cardSlugOf(theme);
  if (card)
    return (
      <div className={`inv inv-poster ${compact ? "inv-compact" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local picture, no optimiser on cPanel */}
        <img src={CARD_POSTERS[card]} alt="" loading="lazy" />
      </div>
    );

  return (
    <div className={`inv inv-${theme} ${compact ? "inv-compact" : ""} ${open ? "is-open" : ""}`}>
      <Decor theme={theme} />

      {!open && (
        <button className="inv-cover" onClick={() => setOpen(true)} aria-label="Open invitation">
          <span className="inv-seal">{initials(data)}</span>
          <span className="inv-cover-hint">Tap to open</span>
        </button>
      )}

      <div className="inv-card" aria-hidden={!open}>
        {data.wording === "muslim" && !isBirthday ? (
          <p className="inv-bismillah" lang="ur" dir="rtl">
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْم
          </p>
        ) : null}

        <p className="inv-hosts">{data.hosts}</p>
        <p className="inv-lead">
          {isBirthday
            ? "invite you to celebrate"
            : data.wording === "muslim"
              ? "request the honour of your presence at the wedding of"
              : "invite you to celebrate the marriage of"}
        </p>

        {isBirthday ? (
          <h2 className="inv-names">
            {data.nameA || "Name"}
            <span className="inv-age">turns {data.age ?? 1}!</span>
          </h2>
        ) : (
          <h2 className="inv-names">
            {data.nameA || "Name"}
            <span className="inv-amp">&amp;</span>
            {data.nameB || "Name"}
          </h2>
        )}

        <ul className="inv-events">
          {data.events.map((ev, i) => (
            <li key={i} className="inv-event" style={{ animationDelay: `${0.9 + i * 0.15}s` }}>
              <span className="inv-event-name">{ev.name}</span>
              <span className="inv-event-date">{formatDate(ev.date)}</span>
              <span className="inv-event-time">{ev.time}</span>
              <span className="inv-event-venue">{ev.venue}</span>
              {!compact && ev.venue && (
                <a
                  className="inv-map"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.venue)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  View on map
                </a>
              )}
            </li>
          ))}
        </ul>

        {!compact && data.events[0] && <Countdown date={data.events[0].date} time={data.events[0].time} />}
      </div>
    </div>
  );
}

export function initials(d: InviteData) {
  const a = (d.nameA || "?").trim()[0] ?? "?";
  const b = d.nameB ? (d.nameB.trim()[0] ?? "") : "";
  return b ? `${a}&${b}` : a;
}

export function parseTime(time: string) {
  const m = time.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (!m) return [19, 0];
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  const ap = m[3]?.toLowerCase();
  if (ap === "pm" && h < 12) h += 12;
  if (ap === "am" && h === 12) h = 0;
  return [h, min];
}

export function Countdown({ date, time }: { date: string; time: string }) {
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

  if (now === null || Number.isNaN(target)) return null;
  const diff = Math.max(0, target - now);
  const parts = [
    ["Days", Math.floor(diff / 86400000)],
    ["Hours", Math.floor(diff / 3600000) % 24],
    ["Min", Math.floor(diff / 60000) % 60],
    ["Sec", Math.floor(diff / 1000) % 60],
  ] as const;

  return (
    <div className="inv-countdown" aria-label="Countdown to the first event">
      {parts.map(([label, value]) => (
        <span key={label}>
          <b>{value}</b>
          {label}
        </span>
      ))}
    </div>
  );
}

/** Theme-specific ornaments drawn behind the card text. */
export function Decor({ theme }: { theme: Theme }) {
  switch (theme) {
    case "mehrab":
      return (
        <div className="decor" aria-hidden>
          <svg className="mehrab-arch" viewBox="0 0 300 420" preserveAspectRatio="none">
            <path
              d="M20 420 V170 Q20 110 70 80 Q120 50 150 12 Q180 50 230 80 Q280 110 280 170 V420"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M34 420 V176 Q34 122 80 94 Q124 66 150 32 Q176 66 220 94 Q266 122 266 176 V420"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.8"
            />
          </svg>
          <span className="lantern l1" />
          <span className="lantern l2" />
        </div>
      );
    case "gulposh":
      return (
        <div className="decor" aria-hidden>
          {["tl", "tr", "bl", "br"].map((c) => (
            <svg key={c} className={`flower f-${c}`} viewBox="0 0 100 100">
              <g className="petals">
                {[0, 72, 144, 216, 288].map((r) => (
                  <ellipse key={r} cx="50" cy="30" rx="13" ry="22" transform={`rotate(${r} 50 50)`} />
                ))}
              </g>
              <circle cx="50" cy="50" r="9" className="centre" />
              <path className="leaf" d="M50 72 Q75 80 92 98 Q66 96 50 72Z" />
              <path className="leaf" d="M50 72 Q25 82 8 98 Q34 95 50 72Z" />
            </svg>
          ))}
        </div>
      );
    case "sitara":
      return (
        <div className="decor" aria-hidden>
          {Array.from({ length: 28 }, (_, i) => (
            <span
              key={i}
              className="star"
              style={{
                left: `${(i * 37) % 100}%`,
                top: `${(i * 53) % 100}%`,
                animationDelay: `${(i % 7) * 0.6}s`,
                transform: `scale(${0.5 + (i % 3) * 0.35})`,
              }}
            />
          ))}
          <span className="moon" />
        </div>
      );
    case "qufl":
      return (
        <div className="decor qf-thumb" aria-hidden />
      );
    case "gulzaar":
      return (
        <div className="decor gz-thumb" aria-hidden />
      );
    case "saada":
      return (
        <div className="decor" aria-hidden>
          <span className="saada-frame" />
        </div>
      );
    case "ghubbare":
      return (
        <div className="decor" aria-hidden>
          {["#ff7a59", "#ffc23d", "#3ec1d3", "#9b6bff", "#ff5d8f"].map((c, i) => (
            <span key={c} className={`balloon b${i}`} style={{ background: c, color: c }} />
          ))}
          {Array.from({ length: 18 }, (_, i) => (
            <span
              key={i}
              className="confetti"
              style={{
                left: `${(i * 29) % 100}%`,
                animationDelay: `${(i % 6) * 0.5}s`,
                background: ["#ff7a59", "#ffc23d", "#3ec1d3", "#9b6bff"][i % 4],
              }}
            />
          ))}
        </div>
      );
  }
}
