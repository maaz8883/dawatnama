"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import DesignCard from "@/components/DesignCard";
import Invitation from "@/components/Invitation";
import InviteExperience from "@/components/experience/InviteExperience";
import PhoneFrame from "@/components/experience/PhoneFrame";
import Watermark from "@/components/order/Watermark";
import type { Design } from "@/lib/designs";
import { loadDraft } from "@/lib/draft";
import type { Plan } from "@/lib/plans";
import { formatPrice, whatsappLink } from "@/lib/site";

type Props = { design: Design; plans: Plan[]; onePrice?: number; others: Design[] };

const tip = (d: Design) =>
  d.theme === "qufl" ? "Tap the lock to turn the key." : d.theme === "gulzaar" ? "Tap the doors, then scroll." : "Hold the seal, then scroll.";

export default function DesignDetail({ design, plans, onePrice, others }: Props) {
  const [live, setLive] = useState(false);
  const [data, setData] = useState(design.sample);
  const [hasDraft, setHasDraft] = useState(false);

  useEffect(() => {
    const d = loadDraft(design.slug);
    if (d) {
      setData(d);
      setHasDraft(true);
    }
  }, [design.slug]);

  useEffect(() => {
    if (!live) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLive(false);
    document.body.style.overflow = "hidden";
    addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      removeEventListener("keydown", onKey);
    };
  }, [live]);

  return (
    <>
      <section className="section dd">
        <div className="container dd-grid">
          <div className="dd-stage">
            <button className="dd-preview" onClick={() => setLive(true)} aria-label={`Open the live preview of ${design.name}`}>
              <div className="dd-card">
                <Invitation theme={design.theme} data={data} compact />
              </div>
              <span className="dd-live">
                <i aria-hidden /> Click for live preview
              </span>
            </button>
          </div>

          <div className="dd-info">
            <nav className="dd-crumbs">
              <Link href="/designs">Designs</Link> <span aria-hidden>/</span> {design.name}
            </nav>
            <p className="kicker">{design.tier} · {design.category === "birthday" ? "Birthday" : design.maxEvents === 1 ? "Save the Date" : "Wedding"}</p>
            <h1 className="dd-title">{design.name}</h1>
            <p className="dd-price">
              <strong>{formatPrice(design.price)}</strong> <s>{formatPrice(design.originalPrice)}</s>
              <span className="dd-off">{Math.round((1 - design.price / design.originalPrice) * 100)}% off</span>
            </p>
            <p className="muted">{design.summary}</p>

            <div className="dd-ctas">
              <Link className="pill-btn dark dd-buy" href={`/buy/${design.slug}`}>
                Buy now <span aria-hidden>↗</span>
              </Link>
              <Link className="pill-btn ghost dd-try" href={`/try/${design.slug}`}>
                {hasDraft ? "Continue editing" : "Edit this design"} <em>Free</em>
              </Link>
            </div>
            <p className="dd-note">Add your names for free. Pay only if you like it.</p>
            {onePrice && (
              <p className="dd-one">
                Just one function? <Link href={`/buy/${design.slug}?plan=one`}>{formatPrice(onePrice)}</Link>
              </p>
            )}

            <ul className="dd-badges">
              <li><b>Ready in 24 hours</b><span>Live as soon as we confirm payment</span></li>
              <li><b>Edit any time</b><span>Change names, dates and venues yourself</span></li>
              <li><b>Help on WhatsApp</b><span>Real people, quick replies</span></li>
            </ul>

            <div className="dd-acc">
              <details open>
                <summary>What you get</summary>
                <div className="dd-plans">
                  {plans.map((p) => (
                    <div key={p.id} className="dd-plan">
                      <div className="dd-plan-head">
                        <b>{p.name}</b>
                        <span>{formatPrice(p.price)}</span>
                      </div>
                      <ul>
                        {p.features.map((f) => (
                          <li key={f}>{f}</li>
                        ))}
                      </ul>
                      <Link className="text-link" href={`/buy/${design.slug}?plan=${p.id}`}>
                        Choose {p.name} →
                      </Link>
                    </div>
                  ))}
                </div>
              </details>
              <details>
                <summary>About this design</summary>
                <p>{design.summary}</p>
                <p className="muted small">
                  {design.maxEvents === 1
                    ? "This card holds one date, made to go out months before the wedding."
                    : `Up to ${design.maxEvents ?? (design.category === "birthday" ? 1 : 4)} functions, each with its own date, time, venue, map and calendar button.`}{" "}
                  Opens with sound, works on any phone, and needs no app.
                </p>
              </details>
              <details>
                <summary>Questions</summary>
                <dl className="dd-faq">
                  <dt>Can I see it with my names before paying?</dt>
                  <dd>Yes. Press &ldquo;Edit this design&rdquo;, type your details and watch the card change. It costs nothing.</dd>
                  <dt>How do I pay?</dt>
                  <dd>By bank transfer, Easypaisa or JazzCash. Send the amount, then enter the transaction ID. We confirm and your card goes live.</dd>
                  <dt>Can I change things after it&apos;s live?</dt>
                  <dd>Yes, from your dashboard, at any time. Guests always see the latest version.</dd>
                  <dt>Something else?</dt>
                  <dd>
                    <a href={whatsappLink(`Assalam o alaikum, I have a question about the ${design.name} design.`)} target="_blank" rel="noreferrer">
                      Ask us on WhatsApp
                    </a>
                    .
                  </dd>
                </dl>
              </details>
            </div>
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="section dd-more">
          <div className="container">
            <h2 className="dd-more-title">Other designs</h2>
            <div className="design-grid">
              {others.map((d) => (
                <DesignCard key={d.slug} design={d} />
              ))}
            </div>
          </div>
        </section>
      )}

      <a className="dd-ask" href={whatsappLink(`Assalam o alaikum, I'm looking at the ${design.name} design.`)} target="_blank" rel="noreferrer">
        Ask us
      </a>

      {live && (
        <div className="dd-modal" role="dialog" aria-modal="true" aria-label={`${design.name} live preview`} onClick={() => setLive(false)}>
          <div className="dd-modal-body" onClick={(e) => e.stopPropagation()}>
            <PhoneFrame>
              <div className="phone-app">
                <InviteExperience theme={design.theme} data={data} demo />
              </div>
              <Watermark />
            </PhoneFrame>
            <p className="dd-modal-tip">{tip(design)}</p>
          </div>
          <button className="dd-close" onClick={() => setLive(false)} aria-label="Close preview">
            ×
          </button>
        </div>
      )}
    </>
  );
}
