"use client";

import { IconBuildingBank, IconDeviceMobile } from "@tabler/icons-react";
import { useState, useTransition } from "react";
import { savePaySettings } from "@/app/(admin)/admin/actions";

type Field = { key: string; label: string; placeholder: string; max: number };

const GROUPS: [string, string, string[]][] = [
  ["Bank transfer", "bank", ["pay_bank_name", "pay_account_title", "pay_account_number", "pay_iban"]],
  ["Easypaisa", "wallet", ["pay_easypaisa", "pay_easypaisa_name"]],
  ["JazzCash", "wallet", ["pay_jazzcash", "pay_jazzcash_name"]],
];

export default function PaySettingsForm({ fields, initial, disabled }: { fields: Field[]; initial: Record<string, string>; disabled?: boolean }) {
  const [values, setValues] = useState(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const byKey = new Map(fields.map((f) => [f.key, f]));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setMsg(null);
        start(async () => {
          const res = await savePaySettings(values);
          setMsg(res.ok ? { ok: true, text: "Saved. Customers now see these details on the Pay step." } : { ok: false, text: res.error });
        });
      }}
    >
      <div className="row row-cards">
        {GROUPS.map(([title, kind, keys]) => (
          <div key={title} className={kind === "bank" ? "col-12" : "col-md-6"}>
            <div className="card">
              <div className="card-header">
                <h3 className="card-title d-flex align-items-center gap-2">
                  {kind === "bank" ? <IconBuildingBank size={20} /> : <IconDeviceMobile size={20} />} {title}
                </h3>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  {keys.map((k) => {
                    const f = byKey.get(k);
                    if (!f) return null;
                    return (
                      <div key={k} className={kind === "bank" ? "col-md-6" : "col-12"}>
                        <label className="form-label" htmlFor={k}>{f.label}</label>
                        <input
                          id={k}
                          className="form-control"
                          value={values[k] ?? ""}
                          placeholder={f.placeholder}
                          maxLength={f.max}
                          disabled={disabled}
                          inputMode={k === "pay_easypaisa" || k === "pay_jazzcash" ? "tel" : undefined}
                          onChange={(e) => setValues((v) => ({ ...v, [k]: e.target.value }))}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ))}
        <div className="col-12">
          {msg && <div className={`alert ${msg.ok ? "alert-success" : "alert-danger"}`} role="status">{msg.text}</div>}
          <button className="btn btn-primary" type="submit" disabled={pending || disabled}>
            {pending ? "Saving…" : "Save payment details"}
          </button>
        </div>
      </div>
    </form>
  );
}
