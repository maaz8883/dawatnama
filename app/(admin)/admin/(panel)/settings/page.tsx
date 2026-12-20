import { IconWallet } from "@tabler/icons-react";
import type { Metadata } from "next";
import AdminPage, { MissingTable } from "@/components/admin/AdminPage";
import PaySettingsForm from "@/components/admin/PaySettingsForm";
import { requireAdmin } from "@/lib/admin";
import { loadPaySettings, PAY_FIELDS } from "@/lib/payments";

export const metadata: Metadata = { title: "Payment settings" };

export default async function AdminSettings() {
  await requireAdmin("/admin/settings");
  const { values, ready } = await loadPaySettings();
  const fields = PAY_FIELDS.map(({ key, label, placeholder, max }) => ({ key, label, placeholder, max }));
  return (
    <AdminPage
      pretitle="Settings"
      title="Payment accounts"
      icon={<IconWallet size={24} />}
      description={<>Customers see these on the Pay step, with a Copy button. Leave a section empty to hide it; if all are empty, customers only see &ldquo;Pay via WhatsApp&rdquo;.</>}
    >
      {!ready && <MissingTable file="db/migrations/004_settings.sql" what="Settings" />}
      <PaySettingsForm fields={fields} initial={values} disabled={!ready} />
    </AdminPage>
  );
}
