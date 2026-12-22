"use client";
/* eslint-disable @next/next/no-img-element -- local pictures */

import { IconArrowBackUp, IconExternalLink, IconEye, IconEyeOff, IconPercentage, IconUsers, IconWand } from "@tabler/icons-react";
import { useState, useTransition } from "react";
import { resetDesignPrice, saveDesignPrice, savePlanPricing } from "@/app/(admin)/admin/actions";

type Item = {
  slug: string;
  name: string;
  tier: string;
  category: string;
  theme: string;
  swatch: [string, string, string];
  thumb: string | null;
  price: number;
  originalPrice: number;
  hidden: boolean;
  changed: boolean;
  basePrice: number;
  baseOriginal: number;
  offersOneFunction: boolean;
  orders: number;
  paid: number;
};
type Pricing = { guestListExtra: number; setupPrice: number; oneFunctionPercent: number };

const rs = (n: number) => `Rs ${Math.round(n).toLocaleString("en-PK")}`;
const toNum = (v: string) => Number(String(v).replace(/[^\d]/g, "")) || 0;
const round100 = (n: number) => Math.round(n / 100) * 100;

export default function DesignPriceManager({ items, pricing }: { items: Item[]; pricing: Pricing }) {
  return (
    <>
      <PlanPricing initial={pricing} />
      <div className="row row-cards mt-1">
        {items.map((it) => (
          <div key={it.slug} className="col-md-6 col-xl-4">
            <DesignPriceCard item={it} pricing={pricing} />
          </div>
        ))}
      </div>
    </>
  );
}

function DesignPriceCard({ item, pricing }: { item: Item; pricing: Pricing }) {
  const [price, setPrice] = useState(String(item.price));
  const [original, setOriginal] = useState(item.originalPrice ? String(item.originalPrice) : "");
  const [hidden, setHidden] = useState(item.hidden);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const p = toNum(price);
  const o = toNum(original);
  const off = o > p && p > 0 ? Math.round((1 - p / o) * 100) : 0;
  const dirty = p !== item.price || o !== item.originalPrice || hidden !== item.hidden;

  // Typing a discount works out the price from the original price.
  function setPercent(v: string) {
    const pct = Math.min(95, Math.max(0, toNum(v)));
    const base = o || p;
    if (!base) return;
    if (!o) setOriginal(String(base));
    setPrice(String(pct ? round100(base * (1 - pct / 100)) : base));
    if (!pct) setOriginal("");
  }

  function save() {
    setMsg(null);
    start(async () => {
      const res = await saveDesignPrice(item.slug, { price, originalPrice: original, hidden });
      setMsg(res.ok ? { ok: true, text: "Saved. The website shows the new price." } : { ok: false, text: res.error });
    });
  }

  return (
    <div className={`card design-price-card ${hidden ? "is-hidden" : ""}`}>
      <div className="dp-top">
        <div
          className="dp-thumb"
          style={item.thumb ? undefined : { background: `linear-gradient(150deg, ${item.swatch[0]}, ${item.swatch[1]})`, color: item.swatch[2] }}
        >
          {item.thumb ? <img src={item.thumb} alt="" /> : <span>{item.name.charAt(0)}</span>}
        </div>
        <div className="dp-head">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <h3 className="card-title m-0">{item.name}</h3>
            {hidden ? <span className="badge bg-secondary-lt">Hidden</span> : <span className="badge bg-green-lt">On website</span>}
          </div>
          <div className="text-secondary small mt-1">
            {item.tier} · {item.category === "wedding" ? "Wedding" : "Birthday"}
          </div>
          <div className="text-secondary small">
            {item.orders} order{item.orders === 1 ? "" : "s"} · {item.paid} paid
          </div>
        </div>
      </div>

      <div className="card-body pt-2">
        <div className="row g-2">
          <div className="col-6">
            <label className="form-label small mb-1" htmlFor={`p-${item.slug}`}>Price (Rs)</label>
            <input id={`p-${item.slug}`} className="form-control" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ""))} />
          </div>
          <div className="col-6">
            <label className="form-label small mb-1" htmlFor={`o-${item.slug}`}>Original price</label>
            <input
              id={`o-${item.slug}`}
              className="form-control"
              inputMode="numeric"
              placeholder="No discount"
              value={original}
              onChange={(e) => setOriginal(e.target.value.replace(/[^\d]/g, ""))}
            />
          </div>
          <div className="col-12">
            <label className="form-label small mb-1" htmlFor={`d-${item.slug}`}>Discount</label>
            <div className="input-group">
              <input id={`d-${item.slug}`} className="form-control" inputMode="numeric" value={off ? String(off) : ""} placeholder="0" onChange={(e) => setPercent(e.target.value)} />
              <span className="input-group-text">
                <IconPercentage size={16} />
              </span>
              {[20, 30, 50].map((v) => (
                <button key={v} type="button" className="btn btn-outline-secondary" onClick={() => setPercent(String(v))}>
                  {v}%
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="dp-preview" aria-label="How customers see the price">
          <span className="text-secondary small">Customers see</span>
          <div>
            <strong>{p ? rs(p) : "—"}</strong>
            {off > 0 && (
              <>
                {" "}
                <s className="text-secondary">{rs(o)}</s> <span className="badge bg-green-lt">{off}% off</span>
              </>
            )}
          </div>
          {p > 0 && (
            <div className="text-secondary small mt-1">
              + Guest List {rs(p + pricing.guestListExtra)}
              {item.offersOneFunction && <> · One Function {rs(Math.max(500, round100((p * pricing.oneFunctionPercent) / 100)))}</>}
            </div>
          )}
        </div>

        <label className="form-check form-switch mt-3 mb-0">
          <input className="form-check-input" type="checkbox" checked={!hidden} onChange={(e) => setHidden(!e.target.checked)} />
          <span className="form-check-label">
            {hidden ? <IconEyeOff size={16} className="me-1" /> : <IconEye size={16} className="me-1" />}
            Show on the website
          </span>
        </label>
        {hidden && <div className="text-secondary small mt-1">Hidden designs can&apos;t be bought. Cards already made with it keep working.</div>}

        {msg && <div className={`alert ${msg.ok ? "alert-success" : "alert-danger"} py-2 mt-3 mb-0`}>{msg.text}</div>}
      </div>

      <div className="card-footer d-flex align-items-center gap-2">
        <a className="btn btn-ghost-secondary btn-sm" href={`/designs/${item.slug}`} target="_blank" rel="noreferrer" title="Open on the website">
          <IconExternalLink size={16} />
        </a>
        {item.changed && (
          <button
            type="button"
            className="btn btn-ghost-secondary btn-sm"
            disabled={pending}
            title={`Back to ${rs(item.basePrice)}`}
            onClick={() => {
              if (!confirm(`Go back to the original price of ${rs(item.basePrice)} and show it on the website?`)) return;
              start(async () => {
                const res = await resetDesignPrice(item.slug);
                if (res.ok) {
                  setPrice(String(item.basePrice));
                  setOriginal(item.baseOriginal > item.basePrice ? String(item.baseOriginal) : "");
                  setHidden(false);
                  setMsg({ ok: true, text: "Back to the standard price." });
                } else setMsg({ ok: false, text: res.error });
              });
            }}
          >
            <IconArrowBackUp size={16} className="me-1" /> Reset
          </button>
        )}
        <button type="button" className="btn btn-primary ms-auto" disabled={pending || !dirty} onClick={save}>
          {pending ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
}

function PlanPricing({ initial }: { initial: Pricing }) {
  const [v, setV] = useState({ guestListExtra: String(initial.guestListExtra), setupPrice: String(initial.setupPrice), oneFunctionPercent: String(initial.oneFunctionPercent) });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const dirty = toNum(v.guestListExtra) !== initial.guestListExtra || toNum(v.setupPrice) !== initial.setupPrice || toNum(v.oneFunctionPercent) !== initial.oneFunctionPercent;
  const field = (k: keyof typeof v) => ({ value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value.replace(/[^\d]/g, "") }) });

  return (
    <div className="card mb-3">
      <div className="card-header">
        <h3 className="card-title">Plans and add-ons</h3>
        <span className="card-subtitle ms-2 d-none d-md-inline">The same for every design</span>
      </div>
      <div className="card-body">
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label" htmlFor="pp-guests">
              <IconUsers size={16} className="me-1" /> Guest List, added to the price
            </label>
            <div className="input-group">
              <span className="input-group-text">+ Rs</span>
              <input id="pp-guests" className="form-control" inputMode="numeric" {...field("guestListExtra")} />
            </div>
            <small className="form-hint">Invitation + Guest List = design price + this.</small>
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="pp-one">One Function, share of the price</label>
            <div className="input-group">
              <input id="pp-one" className="form-control" inputMode="numeric" {...field("oneFunctionPercent")} />
              <span className="input-group-text">%</span>
            </div>
            <small className="form-hint">For a Rs 10,000 design: {rs(Math.max(500, round100((10000 * toNum(v.oneFunctionPercent)) / 100)))}.</small>
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="pp-setup">
              <IconWand size={16} className="me-1" /> &ldquo;Set it up for me&rdquo;
            </label>
            <div className="input-group">
              <span className="input-group-text">+ Rs</span>
              <input id="pp-setup" className="form-control" inputMode="numeric" {...field("setupPrice")} />
            </div>
            <small className="form-hint">Optional help at checkout.</small>
          </div>
        </div>
        {msg && <div className={`alert ${msg.ok ? "alert-success" : "alert-danger"} py-2 mt-3 mb-0`}>{msg.text}</div>}
      </div>
      <div className="card-footer d-flex">
        <button
          type="button"
          className="btn btn-primary ms-auto"
          disabled={pending || !dirty}
          onClick={() => {
            setMsg(null);
            start(async () => {
              const res = await savePlanPricing(v);
              setMsg(res.ok ? { ok: true, text: "Saved. Every design's plans use these prices now." } : { ok: false, text: res.error });
            });
          }}
        >
          {pending ? "Saving…" : "Save plan prices"}
        </button>
      </div>
    </div>
  );
}
