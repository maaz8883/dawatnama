import "server-only";

export type PayAccount = { method: "bank" | "easypaisa" | "jazzcash"; label: string; lines: [string, string][] };

/**
 * Where customers send money. Filled from environment variables so the details can change without code:
 * PAY_BANK_NAME, PAY_ACCOUNT_TITLE, PAY_ACCOUNT_NUMBER, PAY_IBAN, PAY_EASYPAISA, PAY_JAZZCASH.
 */
export function payAccounts(): PayAccount[] {
  const e = process.env;
  const title = e.PAY_ACCOUNT_TITLE ?? "";
  const out: PayAccount[] = [];
  if (e.PAY_BANK_NAME && (e.PAY_ACCOUNT_NUMBER || e.PAY_IBAN)) {
    out.push({
      method: "bank",
      label: "Bank transfer",
      lines: [
        ["Bank", e.PAY_BANK_NAME],
        ["Account title", title],
        ["Account number", e.PAY_ACCOUNT_NUMBER ?? ""],
        ["IBAN", e.PAY_IBAN ?? ""],
      ].filter(([, v]) => v) as [string, string][],
    });
  }
  if (e.PAY_EASYPAISA) out.push({ method: "easypaisa", label: "Easypaisa", lines: [["Number", e.PAY_EASYPAISA], ["Name", title]].filter(([, v]) => v) as [string, string][] });
  if (e.PAY_JAZZCASH) out.push({ method: "jazzcash", label: "JazzCash", lines: [["Number", e.PAY_JAZZCASH], ["Name", title]].filter(([, v]) => v) as [string, string][] });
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
