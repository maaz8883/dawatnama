"use client";

import { useEffect, useRef, useState } from "react";
import StoryPhone, { storySteps } from "@/components/experience/StoryPhone";
import type { Design } from "@/lib/designs";

/** "How guests experience it": the phone stays in view while the steps scroll past. */
export default function Story({ design }: { design: Design }) {
  const [step, setStep] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="story" id="experience">
      <div className="container story-grid">
        <div className="story-sticky">
          <StoryPhone step={step} design={design} />
          <ol className="story-dots" aria-hidden>
            {storySteps.map((_, i) => (
              <li key={i} className={i === step ? "on" : i < step ? "done" : ""} />
            ))}
          </ol>
        </div>
        <div className="story-steps">
          <div className="story-intro" data-reveal>
            <p className="eyebrow">The guest experience</p>
            <h2 className="display">
              Not a picture. <em>A moment they open.</em>
            </h2>
            <p className="lead">Scroll to see exactly what happens on your guest&apos;s phone.</p>
          </div>
          {storySteps.map((s, i) => (
            <article
              key={s.title}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-step={i}
              className={`story-step ${i === step ? "active" : ""}`}
            >
              <span className="story-num">0{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
