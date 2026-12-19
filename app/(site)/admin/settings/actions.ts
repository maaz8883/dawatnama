"use server";

import { revalidatePath } from "next/cache";
import { getAdmin } from "@/lib/admin";
import { execute } from "@/lib/db";
import { isMissingSettings, PAY_FIELDS } from "@/lib/payments";

type Result = { ok: true } | { ok: false; error: string };

/** Saves the payment details customers see on the Pay step. Empty fields are saved as empty (hidden). */
export async function savePaySettings(input: Record<string, unknown>): Promise<Result> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, error: "Admins only." };

  const values: [string, string][] = [];
  for (const f of PAY_FIELDS) {
    const v = String(input?.[f.key] ?? "").replace(/\s+/g, " ").trim();
    if (v.length > f.max) return { ok: false, error: `${f.label} is too long (max ${f.max} characters).` };
    values.push([f.key, v]);
  }
  const get = (k: string) => values.find(([key]) => key === k)?.[1] ?? "";
  if (get("pay_bank_name") && !get("pay_account_number") && !get("pay_iban"))
    return { ok: false, error: "Add an account number or IBAN for the bank, or clear the bank name." };
  if ((get("pay_account_number") || get("pay_iban")) && !get("pay_bank_name"))
    return { ok: false, error: "Add the bank name too." };
  for (const k of ["pay_easypaisa", "pay_jazzcash"]) {
    const n = get(k);
    if (n && !/^[0-9+\-\s]{7,20}$/.test(n)) return { ok: false, error: "Wallet numbers can only have digits, spaces, + and -." };
  }

  try {
    for (const [k, v] of values) {
      await execute(
        "INSERT INTO settings (k, v, updated_by) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v), updated_by = VALUES(updated_by)",
        [k, v, admin.email],
      );
    }
  } catch (err) {
    if (isMissingSettings(err)) return { ok: false, error: "The settings table is missing. Run db/migrations/004_settings.sql on the database first." };
    throw err;
  }
  revalidatePath("/admin/settings");
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}
