"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { InviteData } from "@/lib/designs";
import type { RsvpInput } from "@/lib/guests";

type Result = { ok: true } | { ok: false; error: string };

type Props = {
  slug: string;
  data: InviteData;
  /** "phone": laid out at a phone's width and scaled into its box. "fill": the whole window (guest page). */
  mode: "phone" | "fill";
  /** Keys of `data.events`, in the same order. */
  eventIds?: string[];
  guestName?: string;
  /** Live card: guests' replies and wishes are passed up from the card and saved. Without it, a preview. */
  onRsvp?: (reply: RsvpInput) => Promise<Result>;
  onBlessing?: (b: { name: string; message: string }) => Promise<Result>;
};

const PHONE_W = 390;

/** The customer's details for /cards/_lib/dawat.js, as base64url JSON after #dw= in the card's address. */
function encode(payload: object) {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * A card from the collection showing the customer's own names, families, dates and venues. The card runs
 * sandboxed (no access to the site's cookies or pages); a live card sends a guest's reply up with postMessage,
 * and only messages from this card's own frame are read.
 */
export default function CardExperience({ slug, data, mode, eventIds, guestName, onRsvp, onBlessing }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ s: number; h: number } | null>(null);
  const live = Boolean(onRsvp);

  const src = useMemo(() => {
    const payload = {
      nameA: data.nameA,
      nameB: data.nameB ?? "",
      hosts: data.hosts,
      familyA: data.familyA ?? "",
      familyB: data.familyB ?? "",
      events: data.events,
      message: data.message ?? "",
      parents: data.parents ?? "",
      dada: data.dada ?? "",
      nana: data.nana ?? "",
      born: data.born,
      guest: guestName ?? "",
      live,
    };
    return `/cards/${slug}/index.html#dw=${encode(payload)}`;
  }, [slug, data, guestName, live]);

  // While someone is typing in the editor, wait for a pause before reloading the card.
  const [shown, setShown] = useState(src);
  useEffect(() => {
    if (src === shown) return;
    const t = setTimeout(() => setShown(src), 700);
    return () => clearTimeout(t);
  }, [src, shown]);

  useEffect(() => {
    if (mode !== "phone") return;
    const el = box.current;
    if (!el) return;
    const fit = () => el.clientWidth && setSize({ s: el.clientWidth / PHONE_W, h: el.clientHeight });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mode]);

  // Replies and wishes from the card.
  const latest = useRef({ data, eventIds, onRsvp, onBlessing });
  latest.current = { data, eventIds, onRsvp, onBlessing };
  useEffect(() => {
    if (!live) return;
    const onMessage = (e: MessageEvent) => {
      if (!frame.current || e.source !== frame.current.contentWindow) return;
      const m = e.data as { dawat?: string; reply?: Record<string, unknown>; name?: unknown; text?: unknown };
      const { data: d, eventIds: ids, onRsvp: save, onBlessing: bless } = latest.current;
      if (m?.dawat === "rsvp" && m.reply && save) {
        const r = m.reply;
        const keys = ids ?? d.events.map((_, i) => String(i));
        const names = String(r.functions ?? "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
        let picked = keys.filter((_, i) => names.includes((d.events[i]?.name ?? "").toLowerCase()));
        const attending = Boolean(r.attending);
        if (attending && !picked.length) picked = keys;
        void save({
          name: String(r.name ?? "").slice(0, 60),
          attending,
          party: attending ? Math.min(20, Math.max(1, Math.round(Number(r.guests) || 1))) : 0,
          events: attending ? picked : [],
          message: "",
        });
      } else if (m?.dawat === "wish" && bless) {
        const name = String(m.name ?? "").trim().slice(0, 60) || guestName || "A guest";
        const message = String(m.text ?? "").trim().slice(0, 500);
        if (message) void bless({ name, message });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [live, guestName]);

  const iframe = (style: React.CSSProperties) => (
    <iframe
      key={shown}
      ref={frame}
      src={shown}
      title="Invitation"
      allow="autoplay; fullscreen"
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms"
      style={style}
    />
  );

  if (mode === "fill") {
    return <div className="card-fill">{iframe({ width: "100%", height: "100%", border: 0, display: "block" })}</div>;
  }
  return (
    <div ref={box} className="card-screen">
      {size && iframe({ width: PHONE_W, height: size.h / size.s, transform: `scale(${size.s})` })}
    </div>
  );
}
