"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Design, InviteData } from "@/lib/designs";
import Finger, { fingerHidden, type FingerState } from "./Finger";
import InviteExperience, { type ExperienceHandle } from "./InviteExperience";
import PhoneFrame from "./PhoneFrame";

type Props = {
  designs: Design[];
  /** Override the sample text (live builder). */
  data?: InviteData;
  autoplay?: boolean;
  showPicker?: boolean;
  /** Called when the demo moves to another design. */
  onDesignChange?: (d: Design) => void;
  className?: string;
};

class Stop extends Error {}

/**
 * A phone that plays the guest's journey by itself: a fingertip holds the seal, the card opens,
 * it scrolls to the events, taps "Add to calendar" and counts down. Touch it and it is yours to explore.
 */
export default function GuestDemo({ designs, data, autoplay = true, showPicker = false, onDesignChange, className = "" }: Props) {
  const [index, setIndex] = useState(0);
  const design = designs[index % designs.length];
  const screenRef = useRef<HTMLDivElement>(null);
  const expRef = useRef<ExperienceHandle>(null);
  const [finger, setFinger] = useState<FingerState>(fingerHidden);
  const [toast, setToast] = useState("");
  const [mode, setMode] = useState<"auto" | "user">(autoplay ? "auto" : "user");
  const [visible, setVisible] = useState(false);
  const [round, setRound] = useState(0);
  const token = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setMode("user");
  }, []);

  // Only animate while the phone is on screen.
  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const showToast = useCallback((t: string) => {
    setToast(t);
    setTimeout(() => setToast(""), 1600);
  }, []);

  /** Position of an element's centre as a percentage of the screen. */
  const pos = useCallback((selector: string) => {
    const screen = screenRef.current?.getBoundingClientRect();
    const r = expRef.current?.rectOf(selector);
    if (!screen || !r) return null;
    return {
      x: ((r.left + r.width / 2 - screen.left) / screen.width) * 100,
      y: ((r.top + r.height / 2 - screen.top) / screen.height) * 100,
    };
  }, []);

  /** Clicks an element inside the card for the demo (an untrusted click, so it doesn't count as the visitor taking over). */
  const clickIn = useCallback((selector: string) => {
    screenRef.current?.querySelector<HTMLElement>(selector)?.click();
  }, []);

  useEffect(() => {
    if (mode !== "auto" || !visible) return;
    const my = ++token.current;
    const alive = () => {
      if (token.current !== my) throw new Stop();
    };
    const wait = (ms: number) =>
      new Promise<void>((res) => setTimeout(res, ms)).then(alive);
    const move = async (x: number, y: number, ms: number, pressing = false) => {
      setFinger({ x, y, visible: true, pressing, ms });
      await wait(ms);
    };
    const swipe = async (scroll: () => Promise<void>, ms: number) => {
      await move(52, 78, 380);
      setFinger((f) => ({ ...f, pressing: true, ms: 120 }));
      await wait(140);
      setFinger({ x: 50, y: 32, visible: true, pressing: true, ms });
      await scroll();
      alive();
      setFinger((f) => ({ ...f, pressing: false, ms: 200 }));
      await wait(220);
    };

    (async () => {
      try {
        const exp = expRef.current;
        if (!exp) return;
        exp.reset();
        setFinger(fingerHidden);
        await wait(900);
        const seal = pos(".env-seal") ?? { x: 50, y: 58 };
        await move(seal.x + 18, seal.y + 22, 10);
        await move(seal.x, seal.y, 650);
        setFinger((f) => ({ ...f, pressing: true, ms: 150 }));
        await exp.hold(1100);
        alive();
        setFinger((f) => ({ ...f, pressing: false, ms: 200 }));
        await move(seal.x + 20, seal.y + 26, 500);
        setFinger((f) => ({ ...f, visible: false }));
        await wait(1900);

        const tap = async (selector: string, after: number, onTap?: () => void) => {
          const p = pos(selector);
          if (!p) return;
          await move(p.x, p.y, 600);
          setFinger((f) => ({ ...f, pressing: true, ms: 120 }));
          await wait(160);
          onTap?.();
          setFinger((f) => ({ ...f, pressing: false, ms: 160 }));
          await wait(after);
        };
        const has = (section: string) => !!exp.rectOf(`[data-section="${section}"]`);

        await swipe(() => exp.scrollTo("letter", 1200), 1200);
        await wait(400);
        await tap('[data-action="letter"]', 2600, () => clickIn('[data-action="letter"]'));

        if (has("families")) {
          await swipe(() => exp.scrollTo("families", 1100), 1100);
          await wait(2600);
        }

        await swipe(() => exp.scrollTo("events", 1100), 1100);
        await wait(1300);
        await tap('[data-event="0"] [data-action="calendar"]', 1300, () => showToast("Added to calendar ✓"));

        await swipe(() => exp.scrollTo("countdown", 1100), 1100);
        await wait(2000);
        if (has("rsvp")) {
          await swipe(() => exp.scrollTo("rsvp", 1000), 1000);
          await wait(500);
          await tap('[data-action="rsvp-send"]', 2600, () => clickIn('[data-action="rsvp-send"]'));
        }
        await swipe(() => exp.scrollTo("closing", 1000), 1000);
        setFinger((f) => ({ ...f, visible: false }));
        await wait(1800);
        if (designs.length > 1) {
          const next = (index + 1) % designs.length;
          setIndex(next);
          onDesignChange?.(designs[next]);
        } else setRound((r) => r + 1);
      } catch (e) {
        if (!(e instanceof Stop)) throw e;
      }
    })();

    return () => {
      token.current++;
    };
  }, [mode, visible, index, round, designs, pos, showToast, onDesignChange, clickIn]);

  const takeOver = (e: React.SyntheticEvent) => {
    if (mode !== "auto" || !e.isTrusted) return;
    token.current++;
    setFinger(fingerHidden);
    setMode("user");
  };

  const pick = (i: number) => {
    token.current++;
    setFinger(fingerHidden);
    setIndex(i);
    onDesignChange?.(designs[i]);
    setMode("auto");
  };

  return (
    <div className={`guest-demo ${className}`}>
      <PhoneFrame ref={screenRef}>
        <div
          className="phone-app"
          onPointerDownCapture={takeOver}
          onWheelCapture={takeOver}
          onClickCapture={(e) => {
            const a = (e.target as HTMLElement).closest(".exp-btn");
            if (a) showToast(a.getAttribute("data-action") === "map" ? "Opens directions in Maps" : "Added to calendar ✓");
          }}
        >
          <InviteExperience
            key={design.slug}
            ref={expRef}
            theme={design.theme}
            data={data ?? design.sample}
            demo
            rsvp
            startOpen={mode === "user" && !autoplay}
          />
        </div>
        <Finger f={finger} />
        <span className={`phone-toast ${toast ? "on" : ""}`}>{toast}</span>
      </PhoneFrame>

      <div className="demo-controls">
        {showPicker && designs.length > 1 && (
          <div className="demo-picker" role="tablist" aria-label="Choose a design">
            {designs.map((d, i) => (
              <button
                key={d.slug}
                role="tab"
                aria-selected={i === index % designs.length}
                className="swatch"
                style={{ background: `linear-gradient(135deg, ${d.swatch[0]} 50%, ${d.swatch[1]} 50%)` }}
                onClick={() => pick(i)}
                title={d.name}
              />
            ))}
          </div>
        )}
        <p className="demo-status">
          {mode === "auto" ? (
            <>
              <span className="dot" /> Playing: {design.name}. Touch the phone to try it yourself
            </>
          ) : (
            <>
              Your turn. Hold the seal, then scroll.{" "}
              <button
                className="link"
                onClick={() => {
                  setMode("auto");
                  setRound((r) => r + 1);
                }}
              >
                ↺ Replay demo
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
