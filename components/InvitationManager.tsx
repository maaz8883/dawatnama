"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { deleteInvitation, publishInvitation, saveInvitation } from "@/app/(site)/dashboard/actions";
import InviteExperience from "@/components/experience/InviteExperience";
import PhoneFrame from "@/components/experience/PhoneFrame";
import GuestsPanel from "@/components/dashboard/GuestsPanel";
import PaymentBox, { type Account, type CustomerPayment } from "@/components/dashboard/PaymentBox";
import RepliesPanel from "@/components/dashboard/RepliesPanel";
import BlessingsPanel from "@/components/dashboard/BlessingsPanel";
import PhotosPanel from "@/components/dashboard/PhotosPanel";
import InviteForm from "@/components/InviteForm";
import type { BlessingRow, GuestRow, ReplyRow } from "@/lib/guest-data";
import type { Design, InviteData } from "@/lib/designs";
import { coupleTitle, eventKeys } from "@/lib/invite";
import { formatPrice, site, whatsappLink } from "@/lib/site";
import { hasGuestList, PLAN_NAMES } from "@/lib/plans";

type Props = {
  id: string;
  design: Design;
  initial: InviteData;
  paid: boolean;
  published: boolean;
  code: string;
  plan: string | null;
  guests: GuestRow[];
  guestsReady: boolean;
  replies: ReplyRow[];
  blessings: BlessingRow[] | null;
  photos: { id: string; caption: string }[] | null;
  accounts: Account[];
  payments: CustomerPayment[] | null;
};

export default function InvitationManager({ id, design, initial, paid, published, code, plan, guests, guestsReady, replies, blessings, photos, accounts, payments }: Props) {
  const router = useRouter();
  const isBirthday = design.category === "birthday";
  const [data, setData] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [origin, setOrigin] = useState("");
  const dirty = JSON.stringify(data) !== JSON.stringify(saved);

  useEffect(() => setOrigin(location.origin), []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = () =>
    new Promise<boolean>((resolve) =>
      start(async () => {
        const res = await saveInvitation(id, data);
        if (res.ok) {
          setSaved(data);
          setMessage({ kind: "ok", text: published ? "Saved. Your guests now see the new details." : "Saved." });
        } else setMessage({ kind: "error", text: res.error });
        resolve(res.ok);
      }),
    );

  const publish = () =>
    start(async () => {
      if (dirty && !(await save())) return;
      const res = await publishInvitation(id);
      if (res.ok) {
        setMessage({ kind: "ok", text: "Your invitation is live! Share the links below." });
        router.refresh();
      } else setMessage({ kind: "error", text: res.error });
    });

  const remove = () => {
    if (!confirm("Delete this draft? This cannot be undone.")) return;
    start(async () => {
      const res = await deleteInvitation(id);
      if (res.ok) router.replace("/dashboard");
      else setMessage({ kind: "error", text: res.error });
    });
  };

  const title = coupleTitle(saved, isBirthday);
  const payMessage = `Assalam o Alaikum ${site.name}! I'd like to pay for my invitation.\n\n*Invitation ID:* ${code}\n*Design:* ${design.name} (${design.tier}), ${formatPrice(design.price)}\n*For:* ${title}\n\nPlease send me the payment details.`;
  const keys = eventKeys(saved.events);
  const links = [
    { label: isBirthday || design.card ? (saved.events.length > 1 ? "All functions" : "Invitation link") : "Full wedding (all events)", url: `${origin}/i/${code}` },
    ...(isBirthday || saved.events.length < 2
      ? []
      : saved.events.map((e, i) => ({ label: `${e.name} only`, url: `${origin}/i/${code}?e=${keys[i]}` }))),
  ];

  return (
    <section className="section editor">
      <div className="container editor-grid">
        <div className="editor-preview">
          <PhoneFrame>
            <div className="phone-app">
              <InviteExperience theme={design.theme} data={{ ...data, photos: (photos ?? []).map((p) => ({ src: `/photo/${p.id}`, caption: p.caption })) }} startOpen demo />
            </div>
          </PhoneFrame>
          <p className="muted small">Live preview · scroll inside the phone</p>
        </div>

        <div className="editor-panel">
          <Link href="/dashboard" className="link small">← My invitations</Link>
          <h1>{title}</h1>
          <p className="muted">
            {design.name} · {design.tier} · {paid && plan ? PLAN_NAMES[plan] ?? formatPrice(design.price) : formatPrice(design.price)}
          </p>

          <ol className="progress">
            <li className="done">Details</li>
            <li className={paid ? "done" : "current"}>Payment</li>
            <li className={published ? "done" : paid ? "current" : ""}>Publish</li>
            <li className={published ? "current" : ""}>Share</li>
          </ol>

          {message && <p className={`notice ${message.kind === "error" ? "notice-error" : ""}`}>{message.text}</p>}

          {!paid && (
            <PaymentBox invitationId={id} slug={design.slug} price={design.price} code={code} payMessage={payMessage} accounts={accounts} payments={payments} />
          )}

          {paid && !published && (
            <div className="step-box">
              <h2 className="panel-title">Payment received. Ready to go live</h2>
              <p className="muted">Check your details one last time, then publish to get your share links.</p>
              <button className="btn btn-large" onClick={publish} disabled={pending}>
                {pending ? "Publishing…" : "Publish invitation"}
              </button>
            </div>
          )}

          {published && (
            <div className="step-box">
              <h2 className="panel-title">Share your invitation</h2>
              <p className="muted">
                {links.length > 1
                  ? "Send the full link to close family, or a single-event link so guests only see the event they're invited to."
                  : "Send this link to your guests."}
              </p>
              <ul className="share-links">
                {links.map((l) => (
                  <ShareLink key={l.url} label={l.label} url={l.url} title={title} />
                ))}
              </ul>
            </div>
          )}

          {paid && !hasGuestList(plan) ? (
            <div className="step-box">
              <h2 className="panel-title">Guest list</h2>
              <p className="muted">
                Your plan ({PLAN_NAMES[plan ?? ""] ?? plan}) has one link for everyone. To give each guest a private link with their name and count their
                replies, upgrade to Invitation + Guest List.
              </p>
              <a className="btn btn-ghost" href={whatsappLink(`Assalam o alaikum, I'd like to upgrade invitation ${code} to the Guest List plan.`)} target="_blank" rel="noreferrer">
                Upgrade on WhatsApp
              </a>
            </div>
          ) : guestsReady ? (
            <>
              {published && <RepliesPanel invitationId={id} data={saved} guests={guests} replies={replies} />}
              {published && blessings && <BlessingsPanel invitationId={id} blessings={blessings} />}
              <GuestsPanel invitationId={id} code={code} data={saved} title={title} published={published} guests={guests} replies={replies} />
            </>
          ) : (
            <div className="step-box">
              <h2 className="panel-title">Guests and replies</h2>
              <p className="notice notice-error">
                Guest links and replies are not switched on yet: the database needs two new tables. Run
                db/migrations/002_guests_rsvps.sql on the database, then reload this page.
              </p>
            </div>
          )}

          <div className="edit-block">
          <h2 className="panel-title">Edit details</h2>
          <InviteForm data={data} onChange={setData} isBirthday={isBirthday} maxEvents={paid && plan === "one" ? 1 : design.maxEvents} card={design.card} />
          <div className="save-bar">
            <button className="btn btn-large" onClick={save} disabled={pending || !dirty}>
              {pending ? "Saving…" : dirty ? "Save changes" : "All changes saved"}
            </button>
            {dirty && (
              <button className="link" onClick={() => setData(saved)} disabled={pending}>
                Undo changes
              </button>
            )}
          </div>
          </div>

          {design.theme === "gulzaar" && <PhotosPanel invitationId={id} photos={photos} />}

          {!paid && (
            <button className="link danger delete" onClick={remove} disabled={pending}>
              Delete this draft
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function ShareLink({ label, url, title }: { label: string; url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      prompt("Copy this link:", url);
    }
  };
  const share = `https://wa.me/?text=${encodeURIComponent(`You're invited! ${title}\n${url}`)}`;
  return (
    <li>
      <span className="share-label">{label}</span>
      <code className="share-url">{url}</code>
      <span className="cta-row">
        <button className="btn btn-small btn-ghost" onClick={copy}>{copied ? "Copied ✓" : "Copy"}</button>
        <a className="btn btn-small" href={share} target="_blank" rel="noreferrer">WhatsApp</a>
        <a className="link small" href={url} target="_blank" rel="noreferrer">Open</a>
      </span>
    </li>
  );
}
