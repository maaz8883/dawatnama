import { getUser } from "@/lib/auth";
import { query } from "@/lib/db";

const ID = /^[0-9a-f-]{36}$/;

/** A gallery photo. Anyone may see the photos of a published invitation; a draft's photos only its owner. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ID.test(id)) return new Response("Not found", { status: 404 });
  let row: { bytes: Buffer; type: string; status: string; user_id: string } | undefined;
  try {
    [row] = await query<{ bytes: Buffer; type: string; status: string; user_id: string }>(
      "SELECT p.bytes, p.type, i.status, i.user_id FROM photos p JOIN invitations i ON i.id = p.invitation_id WHERE p.id = ?",
      [id],
    );
  } catch {
    return new Response("Not found", { status: 404 });
  }
  if (!row) return new Response("Not found", { status: 404 });
  const isPublic = row.status === "published";
  if (!isPublic) {
    const user = await getUser();
    if (!user || user.id !== row.user_id) return new Response("Not found", { status: 404 });
  }
  return new Response(new Uint8Array(row.bytes), {
    headers: {
      "Content-Type": row.type,
      // a photo id never changes its picture (a new upload gets a new id)
      "Cache-Control": isPublic ? "public, max-age=31536000, immutable" : "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
