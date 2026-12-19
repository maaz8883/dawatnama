import "server-only";
import { query } from "@/lib/db";

export type PayAccount = { method: "bank" | "easypaisa" | "jazzcash"; label: string; lines: [string, string][] };

/** The payment details the admin edits in Admin → Settings. Each key is also read from an
 *  environment variable (PAY_BANK_NAME …) as a fallback until it is saved in the admin panel. */
export const PAY_FIELDS = [
  { key: "pay_bank_name", env: "PAY_BANK_NAME", label: "Bank name", placeholder: "Meezan Bank", max: 60 },
  { key: "pay_account_title", env: "PAY_ACCOUNT_TITLE", label: "Account title", placeholder: "Name on the account", max: 80 },
  { key: "pay_account_number", env: "PAY_ACCOUNT_NUMBER", label: "Account number", placeholder: "0123 4567890123", max: 40 },
  { key: "pay_iban", env: "PAY_IBAN", label: "IBAN", placeholder: "PK00 XXXX 0000 0000 0000 0000", max: 40 },
  { key: "pay_easypaisa", env: "PAY_EASYPAISA", label: "Easypaisa number", placeholder: "0311 1234567", max: 20 },
  { key: "pay_easypaisa_name", env: "PAY_EASYPAISA_NAME", label: "Easypaisa account name", placeholder: "Leave empty to use the account title", max: 80 },
  { key: "pay_jazzcash", env: "PAY_JAZZCASH", label: "JazzCash number", placeholder: "0311 1234567", max: 20 },
  { key: "pay_jazzcash_name", env: "PAY_JAZZCASH_NAME", label: "JazzCash account name", placeholder: "Leave empty to use the account title", max: 80 },
] as const;

export type PayKey = (typeof PAY_FIELDS)[number]["key"];
export type PaySettings = Record<PayKey, string>;

export function isMissingSettings(err: unknown) {
  const e = err as { code?: string; errno?: number; sqlMessage?: string };
  return (e?.code === "ER_NO_SUCH_TABLE" || e?.errno === 1146) && /settings/.test(e?.sqlMessage ?? "settings");
}

/** Saved values win; a field never saved in the admin panel falls back to its environment variable. */
export async function loadPaySettings(): Promise<{ values: PaySettings; ready: boolean }> {
  const saved = new Map<string, string>();
  let ready = true;
  try {
    const rows = await query<{ k: string; v: string }>(
      `SELECT k, v FROM settings WHERE k IN (${PAY_FIELDS.map(() => "?").join(",")})`,
      PAY_FIELDS.map((f) => f.key),
    );
    for (const r of rows) saved.set(r.k, r.v);
  } catch (err) {
    if (!isMissingSettings(err)) throw err;
    ready = false;
    console.error("[settings] The settings table is missing. Run db/migrations/004_settings.sql on the database.");
  }
  const values = {} as PaySettings;
  for (const f of PAY_FIELDS) values[f.key] = (saved.has(f.key) ? saved.get(f.key) : process.env[f.env]) ?? "";
  return { values, ready };
}

/** Where customers send money, built from the admin's payment settings. */
export async function payAccounts(): Promise<PayAccount[]> {
  const { values: s } = await loadPaySettings();
  const pick = (lines: [string, string][]) => lines.filter(([, v]) => v);
  const out: PayAccount[] = [];
  if (s.pay_bank_name && (s.pay_account_number || s.pay_iban)) {
    out.push({
      method: "bank",
      label: "Bank transfer",
      lines: pick([
        ["Bank", s.pay_bank_name],
        ["Account title", s.pay_account_title],
        ["Account number", s.pay_account_number],
        ["IBAN", s.pay_iban],
      ]),
    });
  }
  if (s.pay_easypaisa)
    out.push({ method: "easypaisa", label: "Easypaisa", lines: pick([["Number", s.pay_easypaisa], ["Name", s.pay_easypaisa_name || s.pay_account_title]]) });
  if (s.pay_jazzcash)
    out.push({ method: "jazzcash", label: "JazzCash", lines: pick([["Number", s.pay_jazzcash], ["Name", s.pay_jazzcash_name || s.pay_account_title]]) });
  return out;
}

export const METHODS: Record<string, string> = {
  bank: "Bank transfer",
  easypaisa: "Easypaisa",
  jazzcash: "JazzCash",
  cash: "Cash",
  other: "Other",
};

export function isMissingPayments(err: unknown) {
  const e = err as { code?: string; errno?: number; sqlMessage?: string };
  return (e?.code === "ER_NO_SUCH_TABLE" || e?.errno === 1146) && /payments/.test(e?.sqlMessage ?? "payments");
}
