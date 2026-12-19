import type { Metadata } from "next";
import Link from "next/link";
import PaySettingsForm from "@/components/admin/PaySettingsForm";
import { requireAdmin } from "@/lib/admin";
import { loadPaySettings, PAY_FIELDS } from "@/lib/payments";

export const metadata: Metadata = { title: "Admin settings", robots: { index: false } };

export default async function AdminSettings() {
  await requireAdmin("/admin/settings");
  const { values, ready } = await loadPaySettings();
  const fields = PAY_FIELDS.map(({ key, label, placeholder, max }) => ({ key, label, placeholder, max }));
  return (
    <section className="section admin">
      <div className="container narrow">
        <div className="section-head">
          <div>
            <p className="eyebrow">Admin</p>
            <h1 className="section-title">Payment accounts</h1>
          </div>
          <Link className="btn btn-ghost" href="/admin">← Orders</Link>
        </div>
        <p className="muted">
          Customers see these details on the Pay step, with a Copy button. Leave a section empty to hide it. If everything is empty, customers only see
          &ldquo;Pay via WhatsApp&rdquo;.
        </p>
        {!ready && (
          <p className="notice notice-error">
            The database needs one new table before settings can be saved. Run <code>db/migrations/004_settings.sql</code> in the TiDB SQL Editor.
          </p>
        )}
        <PaySettingsForm fields={fields} initial={values} disabled={!ready} />
      </div>
    </section>
  );
}
