"use client";

import { useState, useTransition } from "react";
import { savePaySettings } from "@/app/(site)/admin/settings/actions";

type Field = { key: string; label: string; placeholder: string; max: number };

const GROUPS: [string, string[]][] = [
  ["Bank transfer", ["pay_bank_name", "pay_account_title", "pay_account_number", "pay_iban"]],
  ["Easypaisa", ["pay_easypaisa", "pay_easypaisa_name"]],
  ["JazzCash", ["pay_jazzcash", "pay_jazzcash_name"]],
];

export default function PaySettingsForm({ fields, initial, disabled }: { fields: Field[]; initial: Record<string, string>; disabled?: boolean }) {
  const [values, setValues] = useState(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const byKey = new Map(fields.map((f) => [f.key, f]));

  return (
    <form
      className="form admin-settings"
      onSubmit={(e) => {
        e.preventDefault();
        setMsg(null);
        start(async () => {
          const res = await savePaySettings(values);
          setMsg(res.ok ? { ok: true, text: "Saved. Customers now see these details." } : { ok: false, text: res.error });
        });
      }}
    >
      {GROUPS.map(([title, keys]) => (
        <fieldset key={title} className="event-fields">
          <legend className="panel-title">{title}</legend>
          {keys.map((k) => {
            const f = byKey.get(k);
            if (!f) return null;
            return (
              <label key={k}>
                {f.label}
                <input
                  value={values[k] ?? ""}
                  placeholder={f.placeholder}
                  maxLength={f.max}
                  disabled={disabled}
                  inputMode={k === "pay_easypaisa" || k === "pay_jazzcash" ? "tel" : undefined}
                  onChange={(e) => setValues((v) => ({ ...v, [k]: e.target.value }))}
                />
              </label>
            );
          })}
        </fieldset>
      ))}
      {msg && <p className={msg.ok ? "notice" : "error"} role="status">{msg.text}</p>}
      <button className="btn btn-primary" type="submit" disabled={pending || disabled}>
        {pending ? "Saving…" : "Save payment details"}
      </button>
    </form>
  );
}
