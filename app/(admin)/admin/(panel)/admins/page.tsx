import { IconKey, IconShieldLock, IconUserPlus } from "@tabler/icons-react";
import type { Metadata } from "next";
import AdminPage from "@/components/admin/AdminPage";
import { AddAdminForm, ChangePasswordForm, RemoveAdminButton } from "@/components/admin/AdminForms";
import Avatar from "@/components/admin/Avatar";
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
    <AdminPage
      pretitle="Settings"
      title="Admins & password"
      icon={<IconShieldLock size={24} />}
      description="People who can open this panel. Each admin signs in with their own username and password."
    >
      <div className="admin-team">
        {admins.map((a) => (
          <div key={a.id} className={`card admin-team-card${a.id === me.id ? " is-me" : ""}`}>
            <div className="card-body">
              <Avatar name={a.name || a.username} size="md" />
              <div className="admin-team-text">
                <b>
                  {a.name || a.username}
                  {a.id === me.id && <span className="badge bg-primary-lt ms-2">You</span>}
                </b>
                <code>@{a.username}</code>
                <span className="text-secondary small">
                  {a.last_login_at ? `Last sign-in ${when(a.last_login_at, true)}` : "Never signed in"} · added {when(a.created_at, true)}
                </span>
              </div>
              {a.id !== me.id && admins.length > 1 && <div className="ms-auto"><RemoveAdminButton id={a.id} username={a.username} /></div>}
            </div>
          </div>
        ))}
      </div>
      <div className="row row-cards mt-1">
        <div className="col-md-6">
          <div className="card h-100">
            <div className="card-header">
              <h3 className="card-title d-flex align-items-center gap-2"><span className="strip-icon sm tone-gold"><IconKey size={18} /></span> Change my password</h3>
            </div>
            <ChangePasswordForm min={MIN_PASSWORD} />
          </div>
        </div>
        <div className="col-md-6">
          <div className="card h-100">
            <div className="card-header">
              <h3 className="card-title d-flex align-items-center gap-2"><span className="strip-icon sm tone-violet"><IconUserPlus size={18} /></span> Add another admin</h3>
            </div>
            <AddAdminForm min={MIN_PASSWORD} />
          </div>
        </div>
      </div>
    </AdminPage>
  );
}
