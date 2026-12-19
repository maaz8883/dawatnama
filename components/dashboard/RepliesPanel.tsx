"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { removeReply } from "@/app/(site)/dashboard/guest-actions";
import type { InviteData } from "@/lib/designs";
import type { GuestRow, ReplyRow } from "@/lib/guest-data";
import { eventKeys } from "@/lib/invite";

type Props = { invitationId: string; data: InviteData; guests: GuestRow[]; replies: ReplyRow[] };

export default function RepliesPanel({ invitationId, data, guests, replies }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const keys = eventKeys(data.events);
  const coming = replies.filter((r) => r.attending);
  const declined = replies.length - coming.length;
  const repliedGuests = new Set(replies.map((r) => r.guestId).filter(Boolean));
  const waiting = guests.filter((g) => !repliedGuests.has(g.id)).length;
  const perEvent = data.events.map((ev, i) => ({
    name: ev.name,
    people: coming.filter((r) => r.events.includes(keys[i])).reduce((n, r) => n + r.party, 0),
  }));
  const max = Math.max(1, ...perEvent.map((e) => e.people));
  const nameOf = (k: string) => data.events[keys.indexOf(k)]?.name ?? k;

  return (
    <div className="step-box replies-panel" id="replies">
      <div className="replies-head">
        <h2 className="panel-title">Replies</h2>
        {(replies.length > 0 || guests.length > 0) && (
          <a className="btn btn-small btn-ghost" href={`/dashboard/${invitationId}/replies`}>
            Download for Excel
          </a>
        )}
      </div>

      <div className="reply-stats">
        <div>
          <b>{coming.reduce((n, r) => n + r.party, 0)}</b>
          <span>people coming</span>
        </div>
        <div>
          <b>{replies.length}</b>
          <span>replies</span>
        </div>
        <div>
          <b>{declined}</b>
          <span>can&apos;t come</span>
        </div>
        {guests.length > 0 && (
          <div>
            <b>{waiting}</b>
            <span>waiting</span>
          </div>
        )}
      </div>

      {data.events.length > 1 && (
        <ul className="event-bars">
          {perEvent.map((e) => (
            <li key={e.name}>
              <span>{e.name}</span>
              <span className="bar">
                <i style={{ width: `${(e.people / max) * 100}%` }} />
              </span>
              <b>{e.people}</b>
            </li>
          ))}
        </ul>
      )}

      {replies.length === 0 ? (
        <p className="muted">No replies yet. They appear here as soon as a guest answers inside the invitation.</p>
      ) : (
        <ul className="reply-list">
          {replies.map((r) => (
            <li key={r.id}>
              <div className="reply-top">
                <b>{r.name}</b>
                {r.attending ? <span className="badge-soft yes">Coming · {r.party}</span> : <span className="badge-soft no">Not coming</span>}
                <time className="muted small" dateTime={r.at}>
                  {new Date(r.at).toLocaleString("en-PK", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                </time>
              </div>
              {r.attending && r.events.length > 0 && <p className="small muted">{r.events.map(nameOf).join(" · ")}</p>}
              {r.message && <p className="reply-msg">“{r.message}”</p>}
              {!r.guestId && (
                <button
                  className="link small danger"
                  disabled={pending}
                  onClick={() => {
                    if (!confirm(`Delete the reply from ${r.name}?`)) return;
                    start(async () => {
                      await removeReply(invitationId, r.id);
                      router.refresh();
                    });
                  }}
                >
                  Delete
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
