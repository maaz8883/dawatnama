"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { removeBlessing } from "@/app/(site)/dashboard/guest-actions";
import type { BlessingRow } from "@/lib/guest-data";

/** Duas guests sent with "Send a blessing" at the end of the invitation. */
export default function BlessingsPanel({ invitationId, blessings }: { invitationId: string; blessings: BlessingRow[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="step-box replies-panel" id="blessings">
      <div className="replies-head">
        <h2 className="panel-title">Blessings {blessings.length > 0 && <span className="muted">· {blessings.length}</span>}</h2>
      </div>
      {blessings.length === 0 ? (
        <p className="muted">No blessings yet. Guests can send you a dua from the end of the invitation, and it appears here.</p>
      ) : (
        <ul className="reply-list">
          {blessings.map((b) => (
            <li key={b.id}>
              <div className="reply-top">
                <b>{b.name}</b>
                <time className="muted small" dateTime={b.at}>
                  {new Date(b.at).toLocaleString("en-PK", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                </time>
              </div>
              <p className="reply-msg">“{b.message}”</p>
              <button
                className="link small danger"
                disabled={pending}
                onClick={() => {
                  if (!confirm(`Delete the blessing from ${b.name}?`)) return;
                  start(async () => {
                    await removeBlessing(invitationId, b.id);
                    router.refresh();
                  });
                }}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
