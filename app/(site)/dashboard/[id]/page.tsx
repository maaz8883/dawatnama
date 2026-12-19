import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import InvitationManager from "@/components/InvitationManager";
import { getDesign } from "@/lib/designs";
import { parseInviteData } from "@/lib/invite";
import { getUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { loadGuestsAndReplies } from "@/lib/guest-data";
import { isMissingPayments, payAccounts } from "@/lib/payments";

export const metadata: Metadata = { title: "Edit invitation" };

export default async function ManageInvitation({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect(`/login?next=/dashboard/${encodeURIComponent(id)}`);
  const [row] = await query<{ id: string; design_slug: string; data: string; paid: number; status: string; code: string }>(
    "SELECT id, design_slug, data, paid, status, code FROM invitations WHERE id = ? AND user_id = ?",
    [id, user.id],
  );
  const design = row && getDesign(row.design_slug);
  if (!row || !design) notFound();
  const { guests, replies, ready } = await loadGuestsAndReplies(row.id);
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
      guests={guests}
      guestsReady={ready}
      accounts={row.paid ? [] : await payAccounts()}
      payments={payments}
      replies={replies}
    />
  );
}
