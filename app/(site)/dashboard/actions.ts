"use server";

import { revalidatePath } from "next/cache";
import { getDesign } from "@/lib/designs";
import { sanitizeInvite } from "@/lib/invite";
import { createClient } from "@/lib/supabase/server";

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

async function client() {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.sub ? supabase : null;
}

export async function createInvitation(designSlug: string, raw: unknown): Promise<Result<{ id: string }>> {
  const supabase = await client();
  if (!supabase) return { ok: false, error: "Please log in again." };
  const design = getDesign(designSlug);
  if (!design) return { ok: false, error: "That design no longer exists." };
  const { data, error } = await supabase
    .from("invitations")
    .insert({ design_slug: design.slug, data: sanitizeInvite(raw, design) })
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: "Could not save your invitation. Please try again." };
  revalidatePath("/dashboard");
  return { ok: true, id: data.id as string };
}

export async function saveInvitation(id: string, raw: unknown): Promise<Result> {
  const supabase = await client();
  if (!supabase) return { ok: false, error: "Please log in again." };
  const { data: row } = await supabase.from("invitations").select("design_slug").eq("id", id).maybeSingle();
  const design = row && getDesign(row.design_slug as string);
  if (!design) return { ok: false, error: "Invitation not found." };
  const { error } = await supabase.from("invitations").update({ data: sanitizeInvite(raw, design) }).eq("id", id);
  if (error) return { ok: false, error: "Could not save. Please try again." };
  revalidatePath(`/dashboard/${id}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function publishInvitation(id: string): Promise<Result> {
  const supabase = await client();
  if (!supabase) return { ok: false, error: "Please log in again." };
  const { error } = await supabase.from("invitations").update({ status: "published" }).eq("id", id);
  if (error) {
    return {
      ok: false,
      error: error.message.includes("Payment") ? "We haven't confirmed your payment yet." : "Could not publish. Please try again.",
    };
  }
  revalidatePath(`/dashboard/${id}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteInvitation(id: string): Promise<Result> {
  const supabase = await client();
  if (!supabase) return { ok: false, error: "Please log in again." };
  const { error, count } = await supabase.from("invitations").delete({ count: "exact" }).eq("id", id);
  if (error || !count) return { ok: false, error: "Only unpaid drafts can be deleted." };
  revalidatePath("/dashboard");
  return { ok: true };
}
