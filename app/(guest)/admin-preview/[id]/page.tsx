import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InviteExperience from "@/components/experience/InviteExperience";
import { getAdmin } from "@/lib/admin";
import { query } from "@/lib/db";
import { getDesign } from "@/lib/card-designs";
import { parseInviteData } from "@/lib/invite";

export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

/** The customer's card as guests will see it, for the admin panel's phone preview. Admins only; works before publishing. */
export default async function AdminPreview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await getAdmin())) notFound();
  const [row] = await query<{ design_slug: string; data: string }>("SELECT design_slug, data FROM invitations WHERE id = ?", [id]);
  const design = row && getDesign(row.design_slug);
  if (!row || !design) notFound();
  return (
    <main className={`guest-page2 guest-${design.theme}`}>
      <InviteExperience theme={design.theme} data={parseInviteData(row.data)} scroller="window" />
    </main>
  );
}
