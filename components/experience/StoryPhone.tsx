"use client";

import { useEffect, useRef, useState } from "react";
import type { Design } from "@/lib/designs";
import { coupleTitle } from "@/lib/invite";
import { site } from "@/lib/site";
import Finger, { fingerHidden, type FingerState } from "./Finger";
import InviteExperience, { type ExperienceHandle } from "./InviteExperience";
import PhoneFrame from "./PhoneFrame";

export const storySteps = [
  { title: "One link arrives", text: "You send a single link to the family group. It opens in any phone's browser, with nothing to install." },
  { title: "They press the seal", text: "A gold ring fills under their thumb as they hold. A small moment that makes opening feel special." },
  { title: "The card opens", text: "The flap lifts away and your names appear, with the design's own animation." },
  { title: "Every detail, one scroll", text: "Each event with its date, time and venue, plus one-tap directions and Add to calendar." },
  { title: "The countdown begins", text: "A live countdown to your first event keeps the excitement going until the day." },
];

/** A phone whose screen follows the step the visitor has scrolled to. */
export default function StoryPhone({ step, design }: { step: number; design: Design }) {
  const screenRef = useRef<HTMLDivElement>(null);
  const expRef = useRef<ExperienceHandle>(null);
  const [finger, setFinger] = useState<FingerState>(fingerHidden);
  const run = useRef(0);
  const title = coupleTitle(design.sample, design.category === "birthday");

  useEffect(() => {
    const my = ++run.current;
    const exp = expRef.current;
    if (!exp) return;
    const live = () => run.current === my;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const sealPos = () => {
      const s = screenRef.current?.getBoundingClientRect();
      const r = exp.rectOf(".env-seal");
      return s && r
        ? { x: ((r.left + r.width / 2 - s.left) / s.width) * 100, y: ((r.top + r.height / 2 - s.top) / s.height) * 100 }
        : { x: 50, y: 58 };
    };

    (async () => {
      if (step <= 1) {
        exp.reset();
        setFinger(fingerHidden);
        if (step === 1) {
          await wait(300);
          if (!live()) return;
          const p = sealPos();
          setFinger({ x: p.x + 16, y: p.y + 20, visible: true, pressing: false, ms: 0 });
          await wait(50);
          setFinger({ x: p.x, y: p.y, visible: true, pressing: false, ms: 600 });
          await wait(700);
          if (!live()) return;
          setFinger((f) => ({ ...f, pressing: true, ms: 150 }));
        }
        return;
      }
      if (!exp.isOpen()) {
        const p = sealPos();
        setFinger({ x: p.x, y: p.y, visible: true, pressing: true, ms: 200 });
        await exp.hold(700);
        if (!live()) return;
        setFinger((f) => ({ ...f, pressing: false, visible: false, ms: 300 }));
        await wait(1500);
        if (!live()) return;
      }
      setFinger((f) => ({ ...f, visible: false }));
      await exp.scrollTo(step === 2 ? "top" : step === 3 ? "events" : "countdown", 900);
    })();
  }, [step]);

  return (
    <PhoneFrame ref={screenRef} className="story-phone">
      <div className="phone-app">
        <InviteExperience ref={expRef} theme={design.theme} data={design.sample} demo rsvp />
      </div>
      <div className={`chat ${step === 0 ? "on" : ""}`} aria-hidden={step !== 0}>
        <div className="chat-head">
          <span className="chat-avatar">F</span>
          <span>
            <b>Family</b>
            <small>Ammi, Abbu, Sara, +24</small>
          </span>
        </div>
        <div className="chat-body">
          <p className="bubble in">Shaadi ki date fix ho gayi? 😍</p>
          <div className="bubble out link">
            <span className="link-card">
              <span className="link-thumb" style={{ background: design.swatch[0], color: design.swatch[1] }}>✉</span>
              <span>
                <b>{title}</b>
                <small>Invitation · {site.name}</small>
              </span>
            </span>
            Aap sab ko dawat hai, card kholiye 💌
            <small className="time">9:42 PM ✓✓</small>
          </div>
        </div>
      </div>
      <Finger f={finger} />
    </PhoneFrame>
  );
}
