"use client";
/* eslint-disable @next/next/no-img-element -- local pictures, no optimiser on cPanel */

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/home/Sections";

type Slide = {
  key: string;
  label: string;
  kicker: string;
  title: [string, string, string]; // before, accent, after
  lead: string;
  bg: string;
  phone: React.ReactNode;
  cta: { href: string; text: string };
};

const SLIDES: Slide[] = [
  {
    key: "gulzaar",
    label: "Wedding cards",
    kicker: "Gulzaar · Wedding invitation",
    title: ["Invitations your guests ", "open,", " not just see."],
    lead: "Garden doors that swing open, every event under its own arch, and music as they scroll.",
    bg: "/designs/gulzaar/garden.webp",
    phone: <img src="/designs/gulzaar/doors.webp" alt="" />,
    cta: { href: "/designs/gulzaar", text: "See Gulzaar" },
  },
  {
    key: "qufl",
    label: "Save the date",
    kicker: "Qufl · Save the date",
    title: ["Save the date, with a key that ", "turns.", ""],
    lead: "A golden key unlocks a candle-lit hall with your names, date and venue.",
    bg: "/designs/qufl/hall.webp",
    phone: <img src="/designs/qufl/lock.webp" alt="" className="hs-contain" />,
    cta: { href: "/designs/qufl", text: "See Save the Date" },
  },
  {
    key: "guests",
    label: "Guest links",
    kicker: "Sent on WhatsApp",
    title: ["A personal invitation for ", "every guest.", ""],
    lead: "Each guest sees their own name and only their events, and replies in one tap.",
    bg: "/designs/gulzaar/doors.webp",
    phone: (
      <div className="hs-chat">
        <div className="hs-chat-head">
          <b>Khala &amp; family</b>
          <small>online</small>
        </div>
        <div className="hs-bubble">
          Assalam o Alaikum Khala! Zain &amp; Alizeh&apos;s invitation is ready 💌
          <span className="hs-link">
            <img src="/designs/gulzaar/garden.webp" alt="" />
            <b>Dear Khala &amp; family</b>
            <small>Mehndi · Baraat · dawatbhejo.com</small>
          </span>
          <small className="hs-time">8:41 pm ✓✓</small>
        </div>
        <div className="hs-reply">Yes, 4 of us are coming 🌸</div>
      </div>
    ),
    cta: { href: "/#features", text: "See what's included" },
  },
];

const DURATION = 7000;

export default function HeroSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [round, setRound] = useState(0); // restarts the progress bar
  const timer = useRef<number | undefined>(undefined);

  const go = useCallback((i: number) => {
    setActive((i + SLIDES.length) % SLIDES.length);
    setRound((r) => r + 1);
  }, []);

  useEffect(() => {
    if (paused) return;
    timer.current = window.setTimeout(() => go(active + 1), DURATION);
    return () => window.clearTimeout(timer.current);
  }, [active, paused, round, go]);

  return (
    <section
      className={`hs ${paused ? "is-paused" : ""}`}
      aria-roledescription="carousel"
      aria-label="DawatBhejo invitations"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="hs-bgs" aria-hidden>
        {SLIDES.map((s, i) => (
          <img key={s.key} src={s.bg} alt="" className={i === active ? "on" : ""} />
        ))}
      </div>

      <div className="container hs-grid">
        <div className="hs-copy">
          {SLIDES.map((s, i) => (
            <div key={s.key} className={`hs-text ${i === active ? "on" : ""}`} aria-hidden={i !== active}>
              <p className="hs-kicker">{s.kicker}</p>
              {i === 0 ? (
                <h1 className="hs-title">
                  {s.title[0]}
                  <em>{s.title[1]}</em>
                  {s.title[2]}
                </h1>
              ) : (
                <h2 className="hs-title">
                  {s.title[0]}
                  <em>{s.title[1]}</em>
                  {s.title[2]}
                </h2>
              )}
              <p className="hs-lead">{s.lead}</p>
              <div className="hs-actions">
                <Link className="pill-btn light" href="/designs" tabIndex={i === active ? 0 : -1}>
                  Choose your design
                  <span className="pill-ico" aria-hidden>
                    <Icon name="arrow" />
                  </span>
                </Link>
                <Link className="text-link light" href={s.cta.href} tabIndex={i === active ? 0 : -1}>
                  {s.cta.text}
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="hs-stage" aria-hidden>
          {SLIDES.map((s, i) => (
            <div key={s.key} className={`hs-phone ${i === active ? "on" : ""}`}>
              <div className="hs-screen">{s.phone}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="container hs-nav">
        {SLIDES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            className={`hs-tab ${i === active ? "on" : ""}`}
            onClick={() => go(i)}
            aria-label={`Show slide ${i + 1}: ${s.label}`}
            aria-current={i === active}
          >
            <span className="hs-num">0{i + 1}</span>
            <span className="hs-label">{s.label}</span>
            <span className="hs-bar">
              <i key={i === active ? round : "idle"} style={{ animationDuration: `${DURATION}ms` }} />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
