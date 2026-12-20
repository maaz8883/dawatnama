import type { Metadata } from "next";
import AdminPage from "@/components/admin/AdminPage";
import { AddAdminForm, ChangePasswordForm, RemoveAdminButton } from "@/components/admin/AdminForms";
import { MIN_PASSWORD, requireAdmin } from "@/lib/admin";
import { when } from "@/lib/admin-format";
import { query } from "@/lib/db";

export const metadata: Metadata = { title: "Admins & password" };

export default async function AdminAdmins() {
  const me = await requireAdmin("/admin/admins");
  const admins = await query<{ id: string; username: string; name: string; last_login_at: Date | null; created_at: Date }>(
    "SELECT id, username, name, last_login_at, created_at FROM admins ORDER BY created_at",
  );
  return (
    <AdminPage pretitle="Settings" title="Admins & password">
      <div className="row row-cards">
        <div className="col-12">
          <div className="card">
            <div className="card-header"><h3 className="card-title">Admins</h3></div>
            <div className="table-responsive">
              <table className="table card-table table-vcenter">
                <thead><tr><th>Name</th><th>Username</th><th>Last login</th><th>Added</th><th /></tr></thead>
                <tbody>
                  {admins.map((a) => (
                    <tr key={a.id}>
                      <td>{a.name || "—"}{a.id === me.id && <span className="badge bg-primary-lt ms-2">You</span>}</td>
                      <td><code>{a.username}</code></td>
                      <td className="text-secondary">{a.last_login_at ? when(a.last_login_at, true) : "Never"}</td>
                      <td className="text-secondary">{when(a.created_at, true)}</td>
                      <td className="text-end">{a.id !== me.id && admins.length > 1 && <RemoveAdminButton id={a.id} username={a.username} />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card">
            <div className="card-header"><h3 className="card-title">Change my password</h3></div>
            <ChangePasswordForm min={MIN_PASSWORD} />
          </div>
        </div>
        <div className="col-md-6">
          <div className="card">
            <div className="card-header"><h3 className="card-title">Add another admin</h3></div>
            <AddAdminForm min={MIN_PASSWORD} />
          </div>
        </div>
      </div>
    </AdminPage>
  );
}
