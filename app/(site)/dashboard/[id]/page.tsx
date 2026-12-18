import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import InvitationManager from "@/components/InvitationManager";
import { getDesign, type InviteData } from "@/lib/designs";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Edit invitation" };

export default async function ManageInvitation({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  if (!supabase) redirect("/login");
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data: row } = await supabase
    .from("invitations")
    .select("id, design_slug, data, paid, status, code")
    .eq("id", id)
    .maybeSingle();
  const design = row && getDesign(row.design_slug as string);
  if (!row || !design) notFound();
  return (
    <InvitationManager
      id={row.id as string}
      design={design}
      initial={row.data as InviteData}
      paid={row.paid as boolean}
      published={row.status === "published"}
      code={row.code as string}
    />
  );
}
