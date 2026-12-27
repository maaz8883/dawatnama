"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";
import { execute, query } from "@/lib/db";
import { isMissingTable } from "@/lib/guest-data";
import { imageType, MAX_PHOTOS } from "@/lib/photos";

type Result = { ok: true } | { ok: false; error: string };
const MAX_BYTES = 2.5 * 1024 * 1024;

async function own(invitationId: string) {
  const user = await getUser();
  if (!user) return null;
  const [row] = await query<{ id: string }>("SELECT id FROM invitations WHERE id = ? AND user_id = ?", [String(invitationId), user.id]);
  return row ?? null;
}

async function guard(fn: () => Promise<Result>): Promise<Result> {
  try {
    return await fn();
  } catch (err) {
    if (!isMissingTable(err)) throw err;
    console.error("[photos] The photos table is missing. Run db/migrations/009_photos.sql on the database.");
    return { ok: false, error: "Photo uploads aren't switched on yet. Please try again later." };
  }
}

/** Adds one photo (the browser sends them one at a time, already resized). */
export async function uploadPhoto(invitationId: string, form: FormData): Promise<Result> {
  return guard(async () => {
    const inv = await own(invitationId);
    if (!inv) return { ok: false, error: "Please log in again." };
    const file = form.get("photo");
    if (!file || typeof file === "string" || file.size === 0) return { ok: false, error: "Choose a photo." };
    if (file.size > MAX_BYTES) return { ok: false, error: "That photo is too large. Please choose a smaller one." };
    const bytes = Buffer.from(await file.arrayBuffer());
    const type = imageType(bytes);
    if (!type) return { ok: false, error: "Photos must be JPG, PNG or WebP pictures." };
    const [{ n, top }] = await query<{ n: number; top: number | null }>("SELECT COUNT(*) AS n, MAX(sort) AS top FROM photos WHERE invitation_id = ?", [inv.id]);
    if (Number(n) >= MAX_PHOTOS) return { ok: false, error: `You can add up to ${MAX_PHOTOS} photos.` };
    await execute("INSERT INTO photos (id, invitation_id, sort, bytes, type) VALUES (?, ?, ?, ?, ?)", [randomUUID(), inv.id, Number(top ?? -1) + 1, bytes, type]);
    revalidatePath(`/dashboard/${inv.id}`);
    return { ok: true };
  });
}

export async function captionPhoto(invitationId: string, photoId: string, caption: string): Promise<Result> {
  return guard(async () => {
    const inv = await own(invitationId);
    if (!inv) return { ok: false, error: "Please log in again." };
    const text = String(caption ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
    await execute("UPDATE photos SET caption = ? WHERE id = ? AND invitation_id = ?", [text, String(photoId), inv.id]);
    return { ok: true };
  });
}

export async function deletePhoto(invitationId: string, photoId: string): Promise<Result> {
  return guard(async () => {
    const inv = await own(invitationId);
    if (!inv) return { ok: false, error: "Please log in again." };
    await execute("DELETE FROM photos WHERE id = ? AND invitation_id = ?", [String(photoId), inv.id]);
    revalidatePath(`/dashboard/${inv.id}`);
    return { ok: true };
  });
}

/** Saves a new order: the photo ids from first to last. */
export async function orderPhotos(invitationId: string, ids: string[]): Promise<Result> {
  return guard(async () => {
    const inv = await own(invitationId);
    if (!inv) return { ok: false, error: "Please log in again." };
    const list = Array.isArray(ids) ? ids.slice(0, MAX_PHOTOS).map(String) : [];
    for (let i = 0; i < list.length; i++) await execute("UPDATE photos SET sort = ? WHERE id = ? AND invitation_id = ?", [i, list[i], inv.id]);
    revalidatePath(`/dashboard/${inv.id}`);
    return { ok: true };
  });
}
