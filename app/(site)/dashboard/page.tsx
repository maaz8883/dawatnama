import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Invitation from "@/components/Invitation";
import { getDesign, type InviteData } from "@/lib/designs";
import { coupleTitle, parseInviteData } from "@/lib/invite";
import { getAdmin } from "@/lib/admin";
import { getUser } from "@/lib/auth";
import { query } from "@/lib/db";

export const metadata: Metadata = { title: "My invitations" };

type Row = { id: string; design_slug: string; data: InviteData; paid: number; status: string };

export default async function Dashboard() {
  const user = await getUser();
  if (!user) redirect("/login?next=/dashboard");
  const email = user.email;
  const isAdmin = Boolean(await getAdmin());
  const rows = (
    await query<Omit<Row, "data"> & { data: string }>(
      "SELECT id, design_slug, data, paid, status FROM invitations WHERE user_id = ? ORDER BY updated_at DESC",
      [user.id],
    )
  ).map((r) => ({ ...r, data: parseInviteData(r.data) }));

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <h1 className="section-title">My invitations</h1>
            {email && <p className="muted small">Logged in as {email}</p>}
          </div>
          <div className="cta-row">
            {isAdmin && <Link className="btn btn-ghost" href="/admin">Admin panel</Link>}
            <Link className="btn" href="/designs">+ New invitation</Link>
            <form action="/auth/signout" method="post">
              <button className="btn btn-ghost">Log out</button>
            </form>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="empty">
            <h2>No invitations yet</h2>
            <p className="muted">Pick a design, add your details and press “Save &amp; continue”.</p>
            <Link className="btn btn-large" href="/designs">Browse designs</Link>
          </div>
        ) : (
          <div className="design-grid">
            {rows.map((r) => {
              const design = getDesign(r.design_slug);
              if (!design) return null;
              const state = r.status === "published" ? "Live" : r.paid ? "Paid · ready to publish" : "Draft · awaiting payment";
              return (
                <Link key={r.id} href={`/dashboard/${r.id}`} className="design-card">
                  <div className="design-thumb">
                    <div className="thumb-scale">
                      <Invitation theme={design.theme} data={r.data} compact />
                    </div>
                  </div>
                  <div className="design-meta">
                    <h3>{coupleTitle(r.data, design.category === "birthday")}</h3>
                    <p className="muted small">{design.name}</p>
                    <span className={`state state-${r.status === "published" ? "live" : r.paid ? "paid" : "draft"}`}>{state}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
