import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Invitation from "@/components/Invitation";
import { getDesign, type InviteData } from "@/lib/designs";
import { coupleTitle } from "@/lib/invite";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My invitations" };

type Row = { id: string; design_slug: string; data: InviteData; paid: boolean; status: string; updated_at: string };

export default async function Dashboard() {
  const supabase = await createClient();
  if (!supabase) redirect("/login");
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login?next=/dashboard");
  const email = claims.claims.email as string | undefined;

  const { data } = await supabase
    .from("invitations")
    .select("id, design_slug, data, paid, status, updated_at")
    .order("updated_at", { ascending: false });
  const rows = (data ?? []) as Row[];

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <h1 className="section-title">My invitations</h1>
            {email && <p className="muted small">Logged in as {email}</p>}
          </div>
          <div className="cta-row">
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
