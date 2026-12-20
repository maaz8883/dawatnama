"use client";

import { useState } from "react";

type Point = { day: string; value: number };

const dayLabel = (d: string, long = false) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-PK", { timeZone: "UTC", day: "numeric", month: "short", ...(long ? { weekday: "short" } : {}) });

/** A round axis maximum: 1, 2, 2.5, 5 × 10^n at or above the data's max. */
function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

const compact = (n: number) => (n >= 1000 ? `${Math.round((n / 1000) * 10) / 10}k` : String(n));

/** Daily bars with a hover / focus tooltip and a table view. One series, so no legend. */
export function DailyBars({ data, unit }: { data: Point[]; unit: "Rs" | "orders" }) {
  const format = (n: number) => (unit === "Rs" ? `Rs ${n.toLocaleString("en-PK")}` : `${n} order${n === 1 ? "" : "s"}`);
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(...data.map((d) => d.value)));
  const ticks = [max, max / 2, 0];
  const h = hover === null ? null : data[hover];

  return (
    <div className="dchart">
      <div className="dchart-plot">
        <div className="dchart-y" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t}>{unit === "Rs" ? compact(t) : t}</span>
          ))}
        </div>
        <div className="dchart-area">
          {ticks.map((t) => (
            <div key={t} className="dchart-grid" style={{ bottom: `${(t / max) * 100}%` }} />
          ))}
          <div className="dchart-bars" role="list" aria-label={`Daily ${unit === "Rs" ? "revenue" : "orders"}, last ${data.length} days`} onMouseLeave={() => setHover(null)}>
            {data.map((d, i) => (
              <div
                key={d.day}
                role="listitem"
                tabIndex={0}
                className={`dchart-hit${hover === i ? " on" : ""}`}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                aria-label={`${dayLabel(d.day, true)}: ${format(d.value)}`}
              >
                <div className="dchart-bar" style={{ height: d.value ? `max(3px, ${(d.value / max) * 100}%)` : 0 }} />
              </div>
            ))}
          </div>
          {h && hover !== null && (
            <div className="dchart-tip" style={{ left: `${((hover + 0.5) / data.length) * 100}%` }} role="status">
              <strong>{format(h.value)}</strong>
              <span>{dayLabel(h.day, true)}</span>
            </div>
          )}
        </div>
      </div>
      <div className="dchart-x" aria-hidden="true">
        <span>{dayLabel(data[0].day)}</span>
        <span>{dayLabel(data[Math.floor(data.length / 2)].day)}</span>
        <span>Today</span>
      </div>
      <details className="dchart-table">
        <summary>Show as table</summary>
        <table className="table table-sm mt-2 mb-0">
          <thead>
            <tr><th>Day</th><th className="text-end">{unit === "Rs" ? "Revenue" : "Orders"}</th></tr>
          </thead>
          <tbody>
            {[...data].reverse().map((d) => (
              <tr key={d.day}><td>{dayLabel(d.day, true)}</td><td className="text-end">{format(d.value)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

/** A tiny trend line for a KPI card; the card's number carries the value. */
export function Sparkline({ data, label }: { data: Point[]; label: string }) {
  const w = 120, h = 36, pad = 3;
  const max = Math.max(1, ...data.map((d) => d.value));
  const pts = data.map((d, i) => [pad + (i * (w - 2 * pad)) / Math.max(1, data.length - 1), h - pad - (d.value / max) * (h - 2 * pad)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${pts.at(-1)![0].toFixed(1)},${h} L${pts[0][0].toFixed(1)},${h} Z`;
  const last = pts.at(-1)!;
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label={label}>
      <title>{label}</title>
      <path d={area} className="spark-area" />
      <path d={line} className="spark-line" />
      <circle cx={last[0]} cy={last[1]} r={3} className="spark-dot" />
    </svg>
  );
}
