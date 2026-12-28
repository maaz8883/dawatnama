"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { formatPrice } from "@/lib/site";

/** One card on the ring: a design of ours or a card from the collection. */
export type RingItem = {
  slug: string;
  name: string;
  label: string;
  price: number;
  originalPrice: number;
  tryHref: string;
  tryLabel: string;
  thumb: ReactNode;
};

/**
 * The homepage banner: a bright stage with every design standing on a slowly turning 3D ring.
 * Drag or swipe to spin it, tap a card to bring it to the front, tap the front card to open it.
 * The ring turns through a CSS variable set from requestAnimationFrame, so React does not re-render per frame.
 */
export default function HeroRing({ designs }: { designs: RingItem[] }) {
  // Enough cards to close the ring nicely, even with only a few designs.
  const cards = useMemo(() => {
    const out: RingItem[] = [];
    while (designs.length > 0 && out.length < 12) out.push(...designs);
    return out.slice(0, Math.max(12, designs.length));
  }, [designs]);
  const n = cards.length;
  const step = 360 / n;

  const ringRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const angle = useRef(0); // current rotation of the ring, degrees
  const target = useRef<number | null>(null); // where a snap or a tap is heading
  const drag = useRef<{ x: number; a: number; moved: boolean } | null>(null);
  const idleUntil = useRef(0);
  const [front, setFront] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let shown = -1;
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!drag.current) {
        if (target.current !== null) {
          const d = target.current - angle.current;
          angle.current += d * Math.min(1, dt / 140);
          if (Math.abs(d) < 0.05) {
            angle.current = target.current;
            target.current = null;
          }
        } else if (!reduce && now > idleUntil.current) {
          angle.current -= dt * 0.0065; // a slow, calm turn
        }
      }
      const a = angle.current;
      ringRef.current?.style.setProperty("--rot", `${a}deg`);
      // Cards at the back fade and darken a little, the front one is bright.
      for (let i = 0; i < n; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const rad = ((i * step + a) * Math.PI) / 180;
        const facing = (Math.cos(rad) + 1) / 2; // 1 front, 0 back
        const f = Math.pow(facing, 1.6);
        el.style.setProperty("--face", f.toFixed(3));
        el.style.zIndex = String(Math.round(facing * 100));
      }
      const idx = (((Math.round(-a / step) % n) + n) % n) as number;
      if (idx !== shown) {
        shown = idx;
        setFront(idx);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [n, step]);

  const pause = (ms = 5000) => (idleUntil.current = performance.now() + ms);
  const snap = () => (target.current = Math.round(angle.current / step) * step);
  const bringToFront = (i: number) => {
    // Shortest way round to card i.
    const want = -i * step;
    let d = (want - angle.current) % 360;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    target.current = angle.current + d;
    pause(7000);
  };

  const d = cards[front];
  const off = d.originalPrice > d.price ? Math.round((1 - d.price / d.originalPrice) * 100) : 0;

  return (
    <section className="hr" aria-label="Our invitation designs">
      <div className="hr-bg" aria-hidden />
      <div className="hr-petals" aria-hidden>
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} style={{ ["--i" as string]: i }} />
        ))}
      </div>

      <div className="container hr-copy">
        <p className="hr-kicker">Digital invitations · Made in Pakistan</p>
        <h1 className="hr-title">
          An invitation your guests <em>open with a touch.</em>
        </h1>
        <p className="hr-lead">One link on WhatsApp. Doors swing open, a key turns, a seal breaks, and every function, venue and map is right there.</p>
      </div>

      <div
        className="hr-stage"
        onPointerEnter={() => pause(60_000)}
        onPointerLeave={() => pause(1500)}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, a: angle.current, moved: false };
          target.current = null;
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x;
          if (Math.abs(dx) > 4) drag.current.moved = true;
          angle.current = drag.current.a + dx * 0.32;
        }}
        onPointerUp={() => {
          if (drag.current?.moved) snap();
          // keep "moved" until the click event has been seen, then forget the drag
          setTimeout(() => (drag.current = null), 0);
          pause(6000);
        }}
        onPointerCancel={() => {
          drag.current = null;
          snap();
        }}
      >
        <div className="hr-ring" ref={ringRef} style={{ ["--n" as string]: n }}>
          {cards.map((c, i) => (
            <button
              key={i}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className={`hr-card ${i === front ? "is-front" : ""}`}
              style={{ ["--a" as string]: `${i * step}deg` }}
              aria-label={i === front ? `Open ${c.name}` : `Show ${c.name}`}
              tabIndex={i < designs.length ? 0 : -1}
              onClick={(e) => {
                if (drag.current?.moved) {
                  e.preventDefault();
                  return;
                }
                if (i === front) window.location.href = `/designs/${c.slug}`;
                else bringToFront(i);
              }}
            >
              {c.thumb}
            </button>
          ))}
        </div>
        <div className="hr-floor" aria-hidden />
      </div>

      <div className="container hr-caption" aria-live="polite">
        <p className="hr-meta">
          {d.label} · {formatPrice(d.price)}
          {off > 0 && (
            <>
              {" "}
              <s>{formatPrice(d.originalPrice)}</s> <b>{off}% off</b>
            </>
          )}
        </p>
        <p className="hr-name">{d.name}</p>
        <div className="hr-actions">
          <Link className="pill-btn dark" href={d.tryHref}>
            {d.tryLabel}
            <span className="pill-ico" aria-hidden>
              ↗
            </span>
          </Link>
          <Link className="hr-ghost" href={`/designs/${d.slug}`}>
            See this design
          </Link>
        </div>
        <p className="hr-hint">Swipe to spin · tap a card to see it</p>
      </div>
    </section>
  );
}
