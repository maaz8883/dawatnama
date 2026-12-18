import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import Invitation from "@/components/Invitation";
import { formatDate, getDesign, type InviteData } from "@/lib/designs";
import { coupleTitle, eventKeys, parseInviteData } from "@/lib/invite";
import { site } from "@/lib/site";
import { dbConfigured, query } from "@/lib/db";

type Params = { params: Promise<{ code: string }>; searchParams: Promise<{ e?: string }> };

const load = cache(async (code: string, eventKey?: string) => {
  if (!/^[0-9a-f]{6,32}$/.test(code)) return null;
  if (!dbConfigured) return null;
  const [row] = await query<{ design_slug: string; data: string }>(
    `SELECT design_slug, data FROM invitations
     WHERE code = ? AND status = 'published' AND (expires_at IS NULL OR expires_at > UTC_TIMESTAMP())`,
    [code],
  );
  const design = row && getDesign(row.design_slug);
  if (!row || !design) return null;
  let invite = parseInviteData(row.data);
  if (eventKey) {
    const keys = eventKeys(invite.events);
    const only = invite.events.filter((_, i) => keys[i] === eventKey);
    if (only.length) invite = { ...invite, events: only };
  }
  return { design, invite };
});

export async function generateMetadata({ params, searchParams }: Params): Promise<Metadata> {
  const [{ code }, { e }] = await Promise.all([params, searchParams]);
  const found = await load(code, e);
  if (!found) return { title: "Invitation", robots: { index: false } };
  const { design, invite } = found;
  const title = `${coupleTitle(invite, design.category === "birthday")} | You're invited`;
  const first = invite.events[0];
  const description = first ? `${first.name} · ${formatDate(first.date)} · ${first.venue}` : "Open your invitation";
  return { title: { absolute: title }, description, robots: { index: false }, openGraph: { title, description } };
}

export default async function GuestInvitation({ params, searchParams }: Params) {
  const [{ code }, { e }] = await Promise.all([params, searchParams]);
  const found = await load(code, e);
  if (!found) notFound();
  const { design, invite } = found;
  return (
    <main className={`guest-page guest-${design.theme}`}>
      <div className="guest-card">
        <Invitation theme={design.theme} data={invite} />
      </div>
      <Link href="/" className="made-with">
        Made with {site.name}
      </Link>
    </main>
  );
}
