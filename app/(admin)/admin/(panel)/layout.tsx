import { headers } from "next/headers";
import AdminShell from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/admin";
import { query } from "@/lib/db";
import { isMissingPayments } from "@/lib/payments";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin((await headers()).get("x-admin-path") ?? "/admin");
  let pending = 0;
  try {
    const [r] = await query<{ n: number }>("SELECT COUNT(*) AS n FROM payments WHERE status = 'pending'");
    pending = Number(r.n);
  } catch (err) {
    if (!isMissingPayments(err)) throw err;
  }
  return (
    <AdminShell admin={{ username: admin.username, name: admin.name }} pending={pending}>
      {children}
    </AdminShell>
  );
}
