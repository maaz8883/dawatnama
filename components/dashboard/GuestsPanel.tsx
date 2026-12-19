"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { addGuests, removeGuest, updateGuestEvents } from "@/app/(site)/dashboard/guest-actions";
import type { InviteData } from "@/lib/designs";
import type { GuestRow, ReplyRow } from "@/lib/guest-data";
import { eventKeys } from "@/lib/invite";

type Props = {
  invitationId: string;
  code: string;
  data: InviteData;
  title: string;
  published: boolean;
  guests: GuestRow[];
  replies: ReplyRow[];
};

export default function GuestsPanel({ invitationId, code, data, title, published, guests, replies }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [list, setList] = useState("");
  const keys = eventKeys(data.events);
  const [picked, setPicked] = useState<string[]>(keys);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [filter, setFilter] = useState("");
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(location.origin), []);

  const replyOf = useMemo(() => new Map(replies.filter((r) => r.guestId).map((r) => [r.guestId!, r])), [replies]);
  const shown = guests.filter((g) => g.name.toLowerCase().includes(filter.trim().toLowerCase()));
  const nameOf = (k: string) => data.events[keys.indexOf(k)]?.name;
  const many = data.events.length > 1;

  const add = () =>
    start(async () => {
      const res = await addGuests(invitationId, list, many ? picked : keys);
      if (res.ok) {
        setList("");
        setMessage({ kind: "ok", text: `${res.added} ${res.added === 1 ? "guest" : "guests"} added. Each one has their own link below.` });
        router.refresh();
      } else setMessage({ kind: "error", text: res.error });
    });

  const toggle = (arr: string[], k: string) => (arr.includes(k) ? arr.filter((x) => x !== k) : [...arr, k]);

  return (
    <div className="step-box guests-panel" id="guests">
      <h2 className="panel-title">Guests and their own links</h2>
      <p className="muted">
        Every guest gets a link that greets them by name and shows only the events you tick for them. Their reply comes back to
        you here.{!published && " Links start working once your invitation is published."}
      </p>

      <div className="guest-add">
        <label>
          Guest names, one per line
          <textarea
            rows={4}
            value={list}
            onChange={(e) => setList(e.target.value)}
            placeholder={"Khalid Chacha & family, 0300 1234567\nThe Khan family\nOffice colleagues"}
          />
        </label>
        <p className="muted small">Add a phone number after a comma to send the link straight to their WhatsApp.</p>
        {many && (
          <div className="guest-events">
            <span className="small">Invited to:</span>
            {data.events.map((ev, i) => (
              <label key={keys[i]} className="check">
                <input type="checkbox" checked={picked.includes(keys[i])} onChange={() => setPicked((p) => toggle(p, keys[i]))} />
                {ev.name}
              </label>
            ))}
          </div>
        )}
        <button className="btn" onClick={add} disabled={pending || !list.trim()}>
          {pending ? "Adding…" : "Add guests"}
        </button>
        {message && <p className={`notice ${message.kind === "error" ? "notice-error" : ""}`}>{message.text}</p>}
      </div>

      {guests.length > 0 && (
        <>
          <div className="guest-head">
            <b>
              {guests.length} {guests.length === 1 ? "guest" : "guests"}
            </b>
            {guests.length > 8 && (
              <input className="guest-search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Search guests" />
            )}
          </div>
          <ul className="guest-list">
            {shown.map((g) => (
              <GuestItem
                key={g.id}
                g={g}
                reply={replyOf.get(g.id)}
                url={`${origin}/i/${code}/${g.code}`}
                title={title}
                muslim={data.wording === "muslim"}
                events={data.events.map((e, i) => ({ key: keys[i], name: e.name }))}
                nameOf={nameOf}
                onEvents={(evs) =>
                  start(async () => {
                    const res = await updateGuestEvents(invitationId, g.id, evs);
                    if (!res.ok) setMessage({ kind: "error", text: res.error });
                    router.refresh();
                  })
                }
                onRemove={() => {
                  if (!confirm(`Remove ${g.name}? Their link will stop working.`)) return;
                  start(async () => {
                    await removeGuest(invitationId, g.id);
                    router.refresh();
                  });
                }}
                disabled={pending}
              />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function GuestItem(props: {
  g: GuestRow;
  reply?: ReplyRow;
  url: string;
  title: string;
  muslim: boolean;
  events: { key: string; name: string }[];
  nameOf: (k: string) => string | undefined;
  onEvents: (evs: string[]) => void;
  onRemove: () => void;
  disabled: boolean;
}) {
  const { g, reply, url, title, muslim, events, nameOf, onEvents, onRemove, disabled } = props;
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const text = `${muslim ? "Assalam o Alaikum" : "Hello"} ${g.name}! You are invited to ${title}. Please open your invitation here:\n${url}`;
  const wa = `https://wa.me/${g.phone}?text=${encodeURIComponent(text)}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      prompt("Copy this message:", text);
    }
  };
  const status = !reply ? (
    <span className="badge-soft">No reply yet</span>
  ) : reply.attending ? (
    <span className="badge-soft yes">Coming · {reply.party}</span>
  ) : (
    <span className="badge-soft no">Not coming</span>
  );
  return (
    <li className="guest-item">
      <div className="guest-main">
        <b>{g.name}</b>
        {status}
        <span className="guest-tags">
          {g.events.map((k) => nameOf(k)).filter(Boolean).map((n) => (
            <span key={n}>{n}</span>
          ))}
          {events.length > 1 && (
            <button className="link small" onClick={() => setEditing((v) => !v)}>
              {editing ? "Done" : "Change"}
            </button>
          )}
        </span>
        {editing && (
          <span className="guest-events">
            {events.map((e) => (
              <label key={e.key} className="check">
                <input
                  type="checkbox"
                  checked={g.events.includes(e.key)}
                  disabled={disabled}
                  onChange={() => onEvents(g.events.includes(e.key) ? g.events.filter((x) => x !== e.key) : [...g.events, e.key])}
                />
                {e.name}
              </label>
            ))}
          </span>
        )}
      </div>
      <div className="guest-actions">
        <button className="btn btn-small btn-ghost" onClick={copy}>
          {copied ? "Copied ✓" : "Copy message"}
        </button>
        <a className="btn btn-small" href={wa} target="_blank" rel="noreferrer">
          WhatsApp
        </a>
        <a className="link small" href={url} target="_blank" rel="noreferrer">
          Open
        </a>
        <button className="link small danger" onClick={onRemove} disabled={disabled} aria-label={`Remove ${g.name}`}>
          Remove
        </button>
      </div>
    </li>
  );
}
