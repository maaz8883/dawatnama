import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import InvitationManager from "@/components/InvitationManager";
import { getDesign } from "@/lib/card-designs";
import { parseInviteData } from "@/lib/invite";
import { getUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { loadBlessings, loadGuestsAndReplies } from "@/lib/guest-data";
import { listPhotos } from "@/lib/photos";
import { isMissingPayments, payAccounts } from "@/lib/payments";
import { isMissingColumn } from "@/lib/plans";

export const metadata: Metadata = { title: "Edit invitation" };

export default async function ManageInvitation({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect(`/login?next=/dashboard/${encodeURIComponent(id)}`);
  type Row = { id: string; design_slug: string; data: string; paid: number; status: string; code: string; plan?: string | null };
  const sql = (extra: string) => `SELECT id, design_slug, data, paid, status, code${extra} FROM invitations WHERE id = ? AND user_id = ?`;
  let row: Row | undefined;
  try {
    [row] = await query<Row>(sql(", plan"), [id, user.id]);
  } catch (err) {
    if (!isMissingColumn(err)) throw err;
    [row] = await query<Row>(sql(""), [id, user.id]); // database not updated with 006_plans.sql yet
  }
  const design = row && getDesign(row.design_slug);
  if (!row || !design) notFound();
  const [{ guests, replies, ready }, blessings, photos] = await Promise.all([loadGuestsAndReplies(row.id), loadBlessings(row.id), listPhotos(row.id)]);
  let payments: { method: string; amount: number; reference: string; status: string; note: string }[] | null = null;
  if (!row.paid) {
    try {
      payments = await query("SELECT method, amount, reference, status, note FROM payments WHERE invitation_id = ? ORDER BY created_at DESC LIMIT 5", [row.id]);
    } catch (err) {
      if (!isMissingPayments(err)) throw err;
    }
  }
  return (
    <InvitationManager
      id={row.id}
      design={design}
      initial={parseInviteData(row.data)}
      paid={Boolean(row.paid)}
      published={row.status === "published"}
      code={row.code}
      plan={row.plan ?? null}
      guests={guests}
      guestsReady={ready}
      accounts={row.paid ? [] : await payAccounts()}
      payments={payments}
      replies={replies}
      blessings={blessings}
      photos={photos}
    />
  );
}
