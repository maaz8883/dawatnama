import "server-only";
import { query } from "@/lib/db";
import { isMissingTable } from "@/lib/guest-data";

export const MAX_PHOTOS = 12;
export type PhotoRow = { id: string; caption: string };

/** Where a stored photo is served from. */
export const photoSrc = (id: string) => `/photo/${id}`;

/** An invitation's photos in order. `null` when the photos table has not been created yet. */
export async function listPhotos(invitationId: string): Promise<PhotoRow[] | null> {
  try {
    return await query<PhotoRow>("SELECT id, caption FROM photos WHERE invitation_id = ? ORDER BY sort, created_at", [invitationId]);
  } catch (err) {
    if (!isMissingTable(err)) throw err;
    return null;
  }
}

/** JPEG, PNG or WebP, judged by the file's first bytes rather than its name. */
export function imageType(b: Buffer) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 4).toString("hex") === "89504e47") return "image/png";
  if (b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "image/webp";
  return null;
}
