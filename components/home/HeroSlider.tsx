"use client";
/* eslint-disable @next/next/no-img-element -- local pictures, no optimiser on cPanel */

import Link from "next/link";
import { useEffect, useState } from "react";
import Invitation from "@/components/Invitation";
import { Icon } from "@/components/home/Sections";
import type { Design } from "@/lib/designs";

const EVERY = 4200;

/** Banner: the message stays still on the left; the card designs turn through three phones on the right. */
export default function HeroSlider({ designs }: { designs: Design[] }) {
  const n = designs.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || n < 2) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % n), EVERY);
    return () => window.clearTimeout(t);
  }, [active, paused, n]);

  const pos = (i: number) => {
    const d = (i - active + n) % n;
    if (d === 0) return "center";
    if (d === 1) return "right";
    if (d === n - 1) return "left";
    return d <= n / 2 ? "hidden-right" : "hidden-left";
  };
  const current = designs[active];

  return (
    <section className="hs">
      <div className="hs-bg" aria-hidden>
        <img src="/designs/qufl/hall.webp" alt="" />
      </div>

      <div className="container hs-grid">
        <div className="hs-copy">
          <p className="hs-kicker">Digital invitations · Made in Pakistan</p>
          <h1 className="hs-title">
            Beautiful digital invitations your guests <em>open.</em>
          </h1>
          <p className="hs-lead">
            Your wedding card on its own link: every function, venue and map, and a personal invitation for each guest, sent on WhatsApp.
          </p>
          <div className="hs-actions">
            <Link className="pill-btn light" href="/designs">
              Choose your design
              <span className="pill-ico" aria-hidden>
                <Icon name="arrow" />
              </span>
            </Link>
            <Link className="text-link light" href="/#features">
              Explore features
            </Link>
          </div>
          <ul className="hs-points">
            <li>
              <Icon name="spark" /> Try free before you pay
            </li>
            <li>
              <Icon name="noapp" /> No app for guests
            </li>
            <li>
              <Icon name="check" /> Ready in 24 hours
            </li>
          </ul>
        </div>

        <div className="hs-stage" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div className="hs-phones" aria-roledescription="carousel" aria-label="Card designs">
            {designs.map((d, i) => {
              const p = pos(i);
              return (
                <button
                  key={d.slug}
                  type="button"
                  className={`hs-phone is-${p}`}
                  onClick={() => setActive(i)}
                  tabIndex={p === "left" || p === "right" ? 0 : -1}
                  aria-hidden={p.startsWith("hidden")}
                  aria-label={`Show ${d.name}`}
                >
                  <span className="hs-screen">
                    <Invitation theme={d.theme} data={d.sample} compact />
                  </span>
                </button>
              );
            })}
          </div>
          <div className="hs-caption">
            <span key={current.slug} className="hs-name">
              {current.name}
            </span>
            <Link className="hs-make" href={`/try/${current.slug}`}>
              Make it yours
              <span aria-hidden>
                <Icon name="arrow" />
              </span>
            </Link>
          </div>
          <div className="hs-dots" role="tablist" aria-label="Choose a design">
            {designs.map((d, i) => (
              <button key={d.slug} type="button" role="tab" aria-selected={i === active} aria-label={d.name} className={i === active ? "on" : ""} onClick={() => setActive(i)} />
            ))}
          </div>
        </div>
      </div>

      <a className="hs-scroll" href="#designs">
        <span aria-hidden>⌄</span> Scroll down
      </a>
    </section>
  );
}
