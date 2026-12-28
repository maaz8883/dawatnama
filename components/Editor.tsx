"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import InviteExperience from "@/components/experience/InviteExperience";
import PhoneFrame from "@/components/experience/PhoneFrame";
import InviteForm from "@/components/InviteForm";
import type { Design, InviteData } from "@/lib/designs";
import { loadDraft, saveDraft } from "@/lib/draft";
import { formatPrice } from "@/lib/site";

export default function Editor({ design }: { design: Design }) {
  const [data, setData] = useState<InviteData>(design.sample);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    const draft = loadDraft(design.slug);
    if (draft) setData(draft);
  }, [design.slug]);

  useEffect(() => {
    saveDraft(design.slug, data);
  }, [design.slug, data]);

  return (
    <section className="section editor">
      <div className="container editor-grid">
        <div className="editor-preview">
          <PhoneFrame>
            <div className="phone-app">
              <InviteExperience key={replayKey} theme={design.theme} data={data} demo />
            </div>
          </PhoneFrame>
          <p className="muted small">
            {design.theme === "qufl"
              ? "Tap the lock to turn the key."
              : design.theme === "gulzaar"
                ? "Tap the doors to open, then scroll inside the phone."
                : "Hold the seal to open, then scroll inside the phone."}
          </p>
          <button className="link replay" onClick={() => setReplayKey((k) => k + 1)}>
            ↺ Play the opening again
          </button>
        </div>

        <div className="editor-panel">
          <p className="eyebrow">{design.tier} design</p>
          <h1>{design.name}</h1>
          <p className="muted">{design.summary}</p>
          <p className="price">
            <strong>{formatPrice(design.price)}</strong> {design.originalPrice > design.price && <s>{formatPrice(design.originalPrice)}</s>}
          </p>

          <h2 className="panel-title">Try it with your details</h2>
          <InviteForm data={data} onChange={setData} isBirthday={design.category === "birthday"} maxEvents={design.maxEvents} card={design.card} />

          <div className="editor-cta">
            <div className="cta-row">
              <Link className="btn btn-large" href={`/dashboard/new?design=${design.slug}`}>
                Save &amp; continue
              </Link>
              <Link className="btn btn-ghost btn-large" href={`/order/${design.slug}`}>
                Order on WhatsApp
              </Link>
            </div>
            <p className="muted small">
              Save it to your free account to edit it any time, pay, and get your share links. Or simply send us your order on WhatsApp.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
