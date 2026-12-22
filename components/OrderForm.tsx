"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Invitation from "@/components/Invitation";
import { formatDate, type Design, type InviteData } from "@/lib/designs";
import { loadDraft } from "@/lib/draft";
import { formatPrice, site, whatsappLink } from "@/lib/site";

export default function OrderForm({ design }: { design: Design }) {
  const [invite, setInvite] = useState<InviteData>(design.sample);
  const [usingSample, setUsingSample] = useState(true);
  const [form, setForm] = useState({ name: "", phone: "", city: "", payment: "Bank transfer", notes: "" });
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const draft = loadDraft(design.slug);
    if (draft) {
      setInvite(draft);
      setUsingSample(false);
    }
  }, [design.slug]);

  const phoneOk = /^(\+?92|0)3\d{9}$/.test(form.phone.replace(/[\s-]/g, ""));
  const ready = form.name.trim().length > 1 && phoneOk;

  function buildMessage() {
    const people =
      design.category === "birthday"
        ? `${invite.nameA} (turning ${invite.age ?? ""})`
        : `${invite.nameA} & ${invite.nameB ?? ""}`;
    const events = invite.events
      .map((e) => `• ${e.name}: ${formatDate(e.date)}, ${e.time}, ${e.venue || "venue to confirm"}`)
      .join("\n");
    return [
      `Assalam o Alaikum ${site.name}! I'd like to order an invitation.`,
      ``,
      `*Design:* ${design.name} (${design.tier}), ${formatPrice(design.price)}`,
      `*For:* ${people}`,
      `*Invited by:* ${invite.hosts}`,
      design.category === "wedding" ? `*Wording:* ${invite.wording === "muslim" ? "Islamic" : "General"}` : null,
      `*Events:*`,
      events,
      ``,
      `*My name:* ${form.name}`,
      `*Phone:* ${form.phone}`,
      form.city ? `*City:* ${form.city}` : null,
      `*Payment:* ${form.payment}`,
      form.notes ? `*Notes:* ${form.notes}` : null,
    ]
      .filter((l) => l !== null)
      .join("\n");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    window.open(whatsappLink(buildMessage()), "_blank", "noopener");
    setSent(true);
  }

  const upd = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  if (sent) {
    return (
      <section className="section">
        <div className="container narrow center">
          <p className="eyebrow">Almost done</p>
          <h1>Your order is on its way to us</h1>
          <p className="lead">
            WhatsApp should have opened with your order filled in. Press <b>Send</b> there, and we&apos;ll reply with payment
            details. Your card goes live once payment is confirmed.
          </p>
          <p className="muted">WhatsApp didn&apos;t open?</p>
          <a className="btn" href={whatsappLink(buildMessage())} target="_blank" rel="noreferrer">
            Open WhatsApp again
          </a>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container order-grid">
        <div className="order-summary">
          <p className="eyebrow">Your order</p>
          <h1>{design.name}</h1>
          <p className="price">
            <strong>{formatPrice(design.price)}</strong> {design.originalPrice > design.price && <s>{formatPrice(design.originalPrice)}</s>}
          </p>
          <div className="order-thumb">
            <Invitation theme={design.theme} data={invite} compact />
          </div>
          {usingSample ? (
            <p className="muted small">
              This shows sample names. <Link href={`/designs/${design.slug}`} className="link">Add your own details</Link>, or
              send them to us on WhatsApp later.
            </p>
          ) : (
            <p className="muted small">
              Showing your details. <Link href={`/designs/${design.slug}`} className="link">Edit them</Link>.
            </p>
          )}
        </div>

        <form className="form order-form" onSubmit={submit}>
          <h2 className="panel-title">Your contact details</h2>
          <label>
            Your name *
            <input value={form.name} onChange={upd("name")} required autoComplete="name" />
          </label>
          <label>
            WhatsApp number *
            <input value={form.phone} onChange={upd("phone")} required inputMode="tel" placeholder="03XX XXXXXXX" autoComplete="tel" />
            {form.phone && !phoneOk && <span className="error">Enter a Pakistani mobile number, e.g. 0300 1234567</span>}
          </label>
          <label>
            City
            <input value={form.city} onChange={upd("city")} autoComplete="address-level2" />
          </label>
          <label>
            How would you like to pay?
            <select value={form.payment} onChange={upd("payment")}>
              <option>Bank transfer</option>
              <option>Easypaisa</option>
              <option>JazzCash</option>
            </select>
          </label>
          <label>
            Anything else we should know?
            <textarea value={form.notes} onChange={upd("notes")} rows={3} placeholder="e.g. Urdu wording, family names, music you'd like" />
          </label>
          <button className="btn btn-large" type="submit" disabled={!ready}>
            Send order on WhatsApp
          </button>
          <p className="muted small">
            By ordering you agree to our <Link href="/terms" className="link">terms</Link> and{" "}
            <Link href="/refund" className="link">refund policy</Link>.
          </p>
        </form>
      </div>
    </section>
  );
}
