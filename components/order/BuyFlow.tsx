"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { checkout } from "@/app/(site)/dashboard/payment-actions";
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
  userEmail: string | null;
  invitationId?: string;
  startOnReceipt: boolean;
};

const NO_COPY = new Set(["Bank", "Name", "Account title"]);

export default function BuyFlow({ design, plans, initialPlan, initialSetup, setupPrice, accounts, userEmail, invitationId, startOnReceipt }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [step, setStep] = useState<1 | 2>(startOnReceipt ? 2 : 1);
  const [plan, setPlan] = useState<PlanId>(initialPlan);
  const [setup, setSetup] = useState(initialSetup);
  const [method, setMethod] = useState<string>(accounts[0]?.method ?? "");
  const [ref, setRef] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [done, setDone] = useState<{ id: string; email: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  // Each new step starts in view: on phones the button that moved us on sits far below the steps.
  const main = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      if (!startOnReceipt) return;
    }
    const top = (main.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 90;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }, [step, done, startOnReceipt]);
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
  const waText = `Assalam o alaikum! I'd like to buy the *${design.name}* design.\n*Plan:* ${chosen.name}${setup ? " + set-up help" : ""}\n*Total:* ${formatPrice(total)}`;

  const copy = async (v: string) => {
    try {
      await navigator.clipboard.writeText(v);
      setCopied(v);
      setTimeout(() => setCopied(""), 1500);
    } catch {}
  };

  const pickFile = async (f: File | null) => {
    setError("");
    if (!f) {
      setFile(null);
      setPreview("");
      return;
    }
    let out = f;
    // Phone screenshots can be large: shrink pictures before sending. PDFs go as they are.
    if (f.type.startsWith("image/") && f.size > 700_000) {
      try {
        out = await shrink(f);
      } catch {}
    }
    if (out.size > 3 * 1024 * 1024) {
      setError("That file is too big. Send a screenshot under 3 MB.");
      return;
    }
    setFile(out);
    setPreview(out.type.startsWith("image/") ? URL.createObjectURL(out) : "");
  };

  const ready = (file || ref.trim().length >= 4) && name.trim().length >= 2 && phone.replace(/\D/g, "").length >= 10 && (userEmail || /\S+@\S+\.\S+/.test(email));

  const submit = () =>
    start(async () => {
      setError("");
      const fd = new FormData();
      fd.set("slug", design.slug);
      fd.set("plan", plan);
      if (setup) fd.set("setup", "1");
      fd.set("method", method);
      fd.set("tid", ref);
      fd.set("name", name);
      fd.set("phone", phone);
      fd.set("email", email);
      if (invitationId) fd.set("inv", invitationId);
      else {
        const d = loadDraft(design.slug);
        if (d) fd.set("draft", JSON.stringify(d));
      }
      if (file) fd.set("receipt", file);
      try {
        const res = await checkout(fd);
        if (!res.ok) setError(res.error);
        else if (res.signedIn) router.push(`/dashboard/${res.id}?paid=sent`);
        else setDone({ id: res.id, email: res.email });
      } catch {
        setError("Couldn't send it. Check your internet and try again, or send the screenshot on WhatsApp.");
      }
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

        <div className="buy-main" ref={main}>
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

          {step === 2 && done && (
            <div className="buy-card buy-done">
              <div className="buy-tick" aria-hidden>✓</div>
              <h1 className="buy-h">Receipt received</h1>
              <p>
                Thank you, {name.split(" ")[0]}. We&apos;re checking your payment of <b>{formatPrice(total)}</b> and will confirm on WhatsApp, usually within a few hours.
              </p>
              <p className="muted">
                Your card is saved to your account <b>{done.email}</b>. To open it, edit it and publish it, log in with that email. We&apos;ll send you a 6-digit code.
              </p>
              <Link className="pill-btn dark" href={`/login?next=${encodeURIComponent(`/dashboard/${done.id}`)}`}>
                Open my card <span aria-hidden>→</span>
              </Link>
            </div>
          )}

          {step === 2 && !done && (
            <div className="buy-card">
              <h1 className="buy-h">Send us the receipt</h1>
              <p className="muted">We check it and confirm on WhatsApp, usually within a few hours.</p>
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

                <div>
                  <span className="buy-label">Screenshot of your payment</span>
                  <span className="buy-sub">A screenshot or your bank&apos;s PDF.</span>
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/*,application/pdf"
                    className="buy-file-input"
                    onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
                  />
                  {file ? (
                    <div className="buy-file">
                      {preview ? <img src={preview} alt="Your receipt" /> : <span className="buy-pdf">PDF</span>}
                      <span className="buy-file-name">{file.name}</span>
                      <button type="button" className="link danger" onClick={() => { pickFile(null); if (fileInput.current) fileInput.current.value = ""; }}>
                        Remove
                      </button>
                    </div>
                  ) : (
                    <button type="button" className="buy-drop" onClick={() => fileInput.current?.click()}>
                      <b>Choose screenshot</b>
                      <span>JPG, PNG or PDF, up to 3 MB</span>
                    </button>
                  )}
                </div>

                <label>
                  Or the transaction ID (TID)
                  <input value={ref} onChange={(e) => setRef(e.target.value)} maxLength={100} placeholder="Only if you have no screenshot" />
                </label>
                <label>
                  Your name
                  <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" />
                </label>
                <label>
                  WhatsApp number
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} placeholder="03xx xxxxxxx" autoComplete="tel" />
                </label>
                {userEmail ? (
                  <p className="buy-as">
                    Ordering as <b>{userEmail}</b>
                  </p>
                ) : (
                  <label>
                    Email
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} autoComplete="email" />
                    <span className="buy-sub">Your card is saved to this email. No password: we send a code when you log in.</span>
                  </label>
                )}
                {error && <p className="error">{error}</p>}
              </div>
              <div className="buy-foot">
                <button className="link" onClick={() => setStep(1)}>
                  ← Back
                </button>
                <button className="pill-btn dark" onClick={submit} disabled={pending || !ready}>
                  {pending ? "Sending…" : "Send receipt"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Redraws a picture at most 1600 px wide as a JPEG, so phone screenshots upload quickly. */
async function shrink(f: File): Promise<File> {
  const bmp = await createImageBitmap(f);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  const blob: Blob = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("shrink"))), "image/jpeg", 0.82));
  return new File([blob], f.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
}
