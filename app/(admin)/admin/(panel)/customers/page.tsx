import { IconSearch } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import AdminPage from "@/components/admin/AdminPage";
import Avatar from "@/components/admin/Avatar";
import { requireAdmin } from "@/lib/admin";
import { likeTerm, when } from "@/lib/admin-format";
import { query } from "@/lib/db";

export const metadata: Metadata = { title: "Customers" };

export default async function AdminCustomers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin("/admin/customers");
  const { q = "" } = await searchParams;
  const term = q.trim().slice(0, 80);
  const rows = await query<{ id: string; email: string; created_at: Date; orders: number; paid: number; live: number }>(
    `SELECT u.id, u.email, u.created_at, COUNT(i.id) AS orders, COALESCE(SUM(i.paid), 0) AS paid, COALESCE(SUM(i.status = 'published'), 0) AS live
     FROM users u LEFT JOIN invitations i ON i.user_id = u.id
     ${term ? "WHERE u.email LIKE ?" : ""}
     GROUP BY u.id, u.email, u.created_at ORDER BY u.created_at DESC LIMIT 300`,
    term ? [likeTerm(term)] : [],
  );

  return (
    <AdminPage pretitle="Customers" title={`${rows.length}${rows.length === 300 ? "+" : ""} customer${rows.length === 1 ? "" : "s"}`}>
      <div className="card">
        <div className="card-header">
          <form action="/admin/customers" className="ms-auto">
            <div className="input-icon">
              <span className="input-icon-addon"><IconSearch size={16} /></span>
              <input className="form-control" name="q" defaultValue={term} placeholder="Search email…" aria-label="Search customers" />
            </div>
          </form>
        </div>
        <div className="table-responsive">
          <table className="table card-table table-vcenter">
            <thead><tr><th>Email</th><th>Orders</th><th>Paid</th><th>Live</th><th>Joined</th><th /></tr></thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id}>
                  <td><div className="d-flex align-items-center gap-2"><Avatar name={u.email} /><span className="text-break-all">{u.email}</span></div></td>
                  <td>{Number(u.orders)}</td>
                  <td>{Number(u.paid)}</td>
                  <td>{Number(u.live)}</td>
                  <td className="text-secondary">{when(u.created_at, true)}</td>
                  <td className="text-end">
                    {Number(u.orders) > 0 && <Link className="btn btn-sm" href={`/admin/orders?q=${encodeURIComponent(u.email)}`}>View orders</Link>}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={6} className="text-secondary py-4 text-center">No customers found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </AdminPage>
  );
}
