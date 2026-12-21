"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { buyDesign } from "@/app/(site)/dashboard/payment-actions";
import Invitation from "@/components/Invitation";
import type { Design } from "@/lib/designs";
import { loadDraft } from "@/lib/draft";
import type { PayAccount } from "@/lib/payments";
import type { Plan, PlanId } from "@/lib/plans";
import { formatPrice, whatsappLink } from "@/lib/site";

type Props = {
  design: Design;
  plans: Plan[];
  initialPlan: PlanId;
  initialSetup: boolean;
  setupPrice: number;
  accounts: PayAccount[];
  loggedIn: boolean;
  invitationId?: string;
  startOnReceipt: boolean;
};

const NO_COPY = new Set(["Bank", "Name", "Account title"]);

export default function BuyFlow({ design, plans, initialPlan, initialSetup, setupPrice, accounts, loggedIn, invitationId, startOnReceipt }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [step, setStep] = useState<1 | 2>(startOnReceipt ? 2 : 1);
  const [plan, setPlan] = useState<PlanId>(initialPlan);
  const [setup, setSetup] = useState(initialSetup);
  const [method, setMethod] = useState<string>(accounts[0]?.method ?? "");
  const [ref, setRef] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [card, setCard] = useState(design.sample);
  useEffect(() => {
    const d = loadDraft(design.slug);
    if (d && !invitationId) setCard(d);
  }, [design.slug, invitationId]);

  const chosen = plans.find((p) => p.id === plan) ?? plans[0];
  const total = chosen.price + (setup ? setupPrice : 0);
  const account = accounts.find((a) => a.method === method);
  const query = `plan=${plan}${setup ? "&setup=1" : ""}${invitationId ? `&inv=${invitationId}` : ""}`;
  const loginHref = `/login?next=${encodeURIComponent(`/buy/${design.slug}?${query}&step=2`)}`;
  const waText = `Assalam o alaikum! I'd like to buy the *${design.name}* design.\n*Plan:* ${chosen.name}${setup ? " + set-up help" : ""}\n*Total:* ${formatPrice(total)}`;

  const copy = async (v: string) => {
    try {
      await navigator.clipboard.writeText(v);
      setCopied(v);
      setTimeout(() => setCopied(""), 1500);
    } catch {}
  };

  const submit = () =>
    start(async () => {
      setError("");
      const res = await buyDesign(design.slug, {
        method,
        reference: ref,
        payerName: name,
        plan,
        setup,
        invitationId,
        draft: invitationId ? undefined : (loadDraft(design.slug) ?? undefined),
      });
      if (res.ok) router.push(`/dashboard/${res.id}?paid=sent`);
      else setError(res.error);
    });

  return (
    <section className="section buy">
      <div className="container buy-grid">
        <aside className="buy-summary">
          <Link href={`/designs/${design.slug}`} className="buy-back">
            ← {design.name}
          </Link>
          <div className="buy-thumb">
            <Invitation theme={design.theme} data={card} compact />
          </div>
          <dl className="buy-lines">
            <div>
              <dt>{chosen.name}</dt>
              <dd>{formatPrice(chosen.price)}</dd>
            </div>
            {setup && (
              <div>
                <dt>Set it up for me</dt>
                <dd>{formatPrice(setupPrice)}</dd>
              </div>
            )}
            <div className="buy-total">
              <dt>Total to send</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>
          <p className="muted small">No app for your guests. Edit anything after it goes live.</p>
        </aside>

        <div className="buy-main">
          <ol className="buy-steps" aria-label="Order steps">
            <li className={step === 1 ? "on" : "done"}>
              <i>{step === 1 ? 1 : "✓"}</i> Send the payment
            </li>
            <li className={step === 2 ? "on" : ""}>
              <i>2</i> Send the receipt
            </li>
          </ol>

          {step === 1 && (
            <div className="buy-card">
              <h1 className="buy-h">Choose your plan</h1>
              <div className="buy-plans" role="radiogroup" aria-label="Plan">
                {plans.map((p) => (
                  <button key={p.id} type="button" role="radio" aria-checked={plan === p.id} className={`buy-plan ${plan === p.id ? "on" : ""}`} onClick={() => setPlan(p.id)}>
                    <span className="buy-radio" aria-hidden />
                    <span className="buy-plan-text">
                      <b>{p.name}</b>
                      <span>{p.blurb}</span>
                    </span>
                    <span className="buy-plan-price">{formatPrice(p.price)}</span>
                  </button>
                ))}
              </div>

              <label className={`buy-addon ${setup ? "on" : ""}`}>
                <input type="checkbox" checked={setup} onChange={(e) => setSetup(e.target.checked)} />
                <span className="buy-plan-text">
                  <b>Set it up for me</b>
                  <span>Send us your details on WhatsApp and we fill in the card, guests and links for you.</span>
                </span>
                <span className="buy-plan-price">+{formatPrice(setupPrice)}</span>
              </label>

              {chosen.id === "one" && <p className="notice">One Function is for a card with a single function. You can add only one event to it.</p>}

              <div className="buy-pay">
                <div className="buy-pay-head">
                  <span>Send exactly</span>
                  <strong>{formatPrice(total)}</strong>
                </div>
                {accounts.length > 0 ? (
                  <>
                    <div className="pay-methods" role="tablist">
                      {accounts.map((a) => (
                        <button key={a.method} role="tab" aria-selected={method === a.method} className={`chip ${method === a.method ? "active" : ""}`} onClick={() => setMethod(a.method)}>
                          {a.label}
                        </button>
                      ))}
                    </div>
                    {account && (
                      <dl className="pay-account">
                        {account.lines.map(([k, v]) => (
                          <div key={k}>
                            <dt>{k}</dt>
                            <dd>
                              {v}
                              {!NO_COPY.has(k) && (
                                <button className="link small" onClick={() => copy(v)}>
                                  {copied === v ? "Copied ✓" : "Copy"}
                                </button>
                              )}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </>
                ) : (
                  <p className="muted">Message us on WhatsApp and we&apos;ll send you our bank, Easypaisa or JazzCash details.</p>
                )}
              </div>

              <div className="buy-foot">
                <span className="muted small">Step 1 of 2</span>
                {accounts.length > 0 ? (
                  <button className="pill-btn dark" onClick={() => setStep(2)}>
                    I have sent it <span aria-hidden>→</span>
                  </button>
                ) : (
                  <a className="pill-btn dark" href={whatsappLink(waText)} target="_blank" rel="noreferrer">
                    Order on WhatsApp <span aria-hidden>↗</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="buy-card">
              <h1 className="buy-h">Send the receipt</h1>
              <p className="muted">
                Enter the transaction ID (TID) from your {account?.label ?? "payment"} receipt. We check it and your card unlocks, usually within a few hours.
              </p>
              {!loggedIn ? (
                <div className="buy-login">
                  <p>
                    Log in with your email so your card is saved to your account. No password. We send you a 6-digit code. Your details stay on this phone while you log in.
                  </p>
                  <Link className="pill-btn dark" href={loginHref}>
                    Log in to continue <span aria-hidden>→</span>
                  </Link>
                </div>
              ) : (
                <div className="form">
                  {accounts.length > 1 && (
                    <label>
                      Paid by
                      <select value={method} onChange={(e) => setMethod(e.target.value)}>
                        {accounts.map((a) => (
                          <option key={a.method} value={a.method}>
                            {a.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    Transaction ID (TID)
                    <input autoFocus value={ref} onChange={(e) => setRef(e.target.value)} maxLength={100} placeholder="e.g. 12345678901" />
                  </label>
                  <label>
                    Paid from (name)
                    <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Account holder's name" />
                  </label>
                  {error && <p className="error">{error}</p>}
                </div>
              )}
              <div className="buy-foot">
                <button className="link" onClick={() => setStep(1)}>
                  ← Back
                </button>
                {loggedIn && (
                  <button className="pill-btn dark" onClick={submit} disabled={pending || ref.trim().length < 4}>
                    {pending ? "Sending…" : `Send · ${formatPrice(total)}`}
                  </button>
                )}
              </div>
              <p className="muted small">
                Can&apos;t find the TID?{" "}
                <a href={whatsappLink(waText)} target="_blank" rel="noreferrer">
                  Send the screenshot on WhatsApp
                </a>
                .
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
