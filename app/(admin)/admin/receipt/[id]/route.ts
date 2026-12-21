import { getAdmin } from "@/lib/admin";
import { query } from "@/lib/db";

/** The receipt screenshot or PDF a customer sent with a payment. Admins only. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) return new Response("Not found", { status: 404 });
  const { id } = await params;
  let row: { receipt: Buffer | null; receipt_type: string | null } | undefined;
  try {
    [row] = await query<{ receipt: Buffer | null; receipt_type: string | null }>("SELECT receipt, receipt_type FROM payments WHERE id = ?", [id]);
  } catch {
    return new Response("Not found", { status: 404 });
  }
  if (!row?.receipt || !row.receipt_type) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(row.receipt), {
    headers: {
      "Content-Type": row.receipt_type,
      "Content-Disposition": "inline",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      // A PDF opens in the browser's viewer; nothing in it may run scripts on this site.
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
