"use client";
/* eslint-disable @next/next/no-img-element -- local pictures */

import { IconArrowBackUp, IconExternalLink, IconEye, IconEyeOff, IconSearch } from "@tabler/icons-react";
import { useMemo, useState, useTransition } from "react";
import { resetCardPrice, saveCardGroupPrice, saveCardPrice } from "@/app/(admin)/admin/actions";

type Item = { slug: string; name: string; occasion: string; group: string; groupLabel: string; poster: string; price: number; originalPrice: number; hidden: boolean; changed: boolean };
type Group = { id: string; label: string; count: number; price: number; original: number };

const rs = (n: number) => `Rs ${Math.round(n).toLocaleString("en-PK")}`;

/** Prices of the ready-made card collection: one occasion at a time, or card by card. */
export default function CardPriceManager({ items, groups }: { items: Item[]; groups: Group[] }) {
  const [group, setGroup] = useState(groups[0]?.id ?? "");
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return items.filter((i) => (t ? `${i.name} ${i.occasion}`.toLowerCase().includes(t) : i.group === group));
  }, [items, group, q]);
  const g = groups.find((x) => x.id === group);

  return (
    <div className="card mt-4">
      <div className="card-header flex-wrap gap-2">
        <div>
          <h3 className="card-title">Card collection</h3>
          <div className="text-secondary small">{items.length} ready-made cards. Set a price for a whole occasion, or change one card.</div>
        </div>
        <div className="ms-auto input-icon" style={{ minWidth: 220 }}>
          <span className="input-icon-addon">
            <IconSearch size={16} />
          </span>
          <input className="form-control" placeholder="Find a card" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="card-body border-bottom">
        <div className="btn-list mb-3">
          {groups.map((x) => (
            <button key={x.id} type="button" className={`btn btn-sm ${x.id === group && !q ? "btn-primary" : "btn-outline-secondary"}`} onClick={() => (setGroup(x.id), setQ(""))}>
              {x.label} <span className="badge ms-1 bg-transparent">{x.count}</span>
            </button>
          ))}
        </div>
        {g && !q && <GroupPrice key={g.id} group={g} />}
      </div>
      <div className="table-responsive">
        <table className="table table-vcenter card-table">
          <thead>
            <tr>
              <th>Card</th>
              <th style={{ width: 130 }}>Price</th>
              <th style={{ width: 130 }}>Crossed out</th>
              <th style={{ width: 110 }}>Website</th>
              <th style={{ width: 170 }} />
            </tr>
          </thead>
          <tbody>
            {shown.map((it) => (
              <CardRow key={it.slug} item={it} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function GroupPrice({ group }: { group: Group }) {
  const [price, setPrice] = useState(String(group.price));
  const [original, setOriginal] = useState(group.original ? String(group.original) : "");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="row g-2 align-items-end"
      onSubmit={(e) => {
        e.preventDefault();
        if (!confirm(`Set ${rs(Number(price) || 0)} for all ${group.count} ${group.label} cards?`)) return;
        start(async () => {
          const r = await saveCardGroupPrice(group.id, { price, originalPrice: original });
          setMsg(r.ok ? { ok: true, text: `Saved for all ${group.count} cards.` } : { ok: false, text: r.error });
          if (r.ok) setTimeout(() => location.reload(), 600);
        });
      }}
    >
      <div className="col-auto">
        <label className="form-label">Price for every {group.label} card</label>
        <input className="form-control" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} />
      </div>
      <div className="col-auto">
        <label className="form-label">Crossed-out price</label>
        <input className="form-control" inputMode="numeric" placeholder="None" value={original} onChange={(e) => setOriginal(e.target.value)} />
      </div>
      <div className="col-auto">
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Saving…" : `Apply to ${group.count} cards`}
        </button>
      </div>
      {msg && <div className={`col-12 small ${msg.ok ? "text-success" : "text-danger"}`}>{msg.text}</div>}
    </form>
  );
}

function CardRow({ item }: { item: Item }) {
  const [price, setPrice] = useState(String(item.price));
  const [original, setOriginal] = useState(item.originalPrice > item.price ? String(item.originalPrice) : "");
  const [hidden, setHidden] = useState(item.hidden);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const dirty = price !== String(item.price) || original !== (item.originalPrice > item.price ? String(item.originalPrice) : "") || hidden !== item.hidden;
  return (
    <tr className={hidden ? "opacity-50" : ""}>
      <td>
        <div className="d-flex align-items-center gap-2">
          <img src={item.poster} alt="" width={34} height={60} style={{ objectFit: "cover", borderRadius: 6 }} loading="lazy" />
          <div>
            <div className="fw-semibold">{item.name}</div>
            <div className="text-secondary small">
              {item.occasion}
              {item.changed && <span className="badge bg-yellow-lt ms-2">Changed</span>}
            </div>
          </div>
        </div>
      </td>
      <td>
        <input className="form-control form-control-sm" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} aria-label={`${item.name} price`} />
      </td>
      <td>
        <input className="form-control form-control-sm" inputMode="numeric" placeholder="None" value={original} onChange={(e) => setOriginal(e.target.value)} aria-label={`${item.name} crossed-out price`} />
      </td>
      <td>
        <button type="button" className={`btn btn-sm ${hidden ? "btn-outline-secondary" : "btn-outline-success"}`} onClick={() => setHidden(!hidden)}>
          {hidden ? <IconEyeOff size={16} /> : <IconEye size={16} />} {hidden ? "Hidden" : "Shown"}
        </button>
      </td>
      <td className="text-end">
        <div className="btn-list justify-content-end flex-nowrap">
          <a className="btn btn-sm btn-icon btn-ghost-secondary" href={`/cards/${item.slug}/index.html`} target="_blank" rel="noreferrer" aria-label="Open the card">
            <IconExternalLink size={16} />
          </a>
          {item.changed && (
            <button
              type="button"
              className="btn btn-sm btn-icon btn-ghost-secondary"
              aria-label="Back to the starting price"
              disabled={pending}
              onClick={() => start(async () => {
                const r = await resetCardPrice(item.slug);
                if (r.ok) location.reload();
                else setMsg({ ok: false, text: r.error });
              })}
            >
              <IconArrowBackUp size={16} />
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm btn-primary"
            disabled={!dirty || pending}
            onClick={() => start(async () => {
              const r = await saveCardPrice(item.slug, { price, originalPrice: original, hidden });
              setMsg(r.ok ? { ok: true, text: "Saved" } : { ok: false, text: r.error });
            })}
          >
            {pending ? "…" : "Save"}
          </button>
        </div>
        {msg && <div className={`small mt-1 ${msg.ok ? "text-success" : "text-danger"}`}>{msg.text}</div>}
      </td>
    </tr>
  );
}
