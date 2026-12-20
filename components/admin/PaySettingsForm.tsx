"use client";

import { IconBuildingBank, IconCopy, IconDeviceMobile, IconEye } from "@tabler/icons-react";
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
        <div className="col-lg-8">
        <div className="row row-cards">
        {GROUPS.map(([title, kind, keys]) => (
          <div key={title} className={kind === "bank" ? "col-12" : "col-md-6"}>
            <div className="card">
              <div className="card-header">
                <h3 className="card-title d-flex align-items-center gap-2">
                  <span className={`strip-icon sm tone-${kind === "bank" ? "teal" : title === "Easypaisa" ? "green" : "orange"}`}>
                    {kind === "bank" ? <IconBuildingBank size={18} /> : <IconDeviceMobile size={18} />}
                  </span>
                  {title}
                </h3>
                <span className={`ms-auto badge badge-dot-status ${keys.some((k) => values[k]?.trim()) ? "bg-green-lt" : "bg-secondary-lt"}`}>
                  {keys.some((k) => values[k]?.trim()) ? "Shown" : "Hidden"}
                </span>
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
        <div className="col-12 settings-save">
          {msg && <div className={`alert ${msg.ok ? "alert-success" : "alert-danger"}`} role="status">{msg.text}</div>}
          <button className="btn btn-primary" type="submit" disabled={pending || disabled}>
            {pending ? "Saving…" : "Save payment details"}
          </button>
        </div>
        </div>
        </div>
        <div className="col-lg-4">
          <Preview values={values} />
        </div>
      </div>
    </form>
  );
}

/** What the customer sees on the Pay step, updated as the admin types. */
function Preview({ values }: { values: Record<string, string> }) {
  const v = (k: string) => values[k]?.trim() ?? "";
  const rows: { title: string; lines: [string, string][] }[] = [];
  if (v("pay_bank_name") || v("pay_account_number") || v("pay_iban"))
    rows.push({ title: v("pay_bank_name") || "Bank transfer", lines: [["Account title", v("pay_account_title")], ["Account number", v("pay_account_number")], ["IBAN", v("pay_iban")]] });
  if (v("pay_easypaisa")) rows.push({ title: "Easypaisa", lines: [["Number", v("pay_easypaisa")], ["Name", v("pay_easypaisa_name")]] });
  if (v("pay_jazzcash")) rows.push({ title: "JazzCash", lines: [["Number", v("pay_jazzcash")], ["Name", v("pay_jazzcash_name")]] });
  return (
    <div className="card settings-preview">
      <div className="card-header">
        <h3 className="card-title d-flex align-items-center gap-2"><IconEye size={18} /> What customers see</h3>
      </div>
      <div className="card-body">
        <div className="settings-preview-phone">
          <div className="spp-head">Pay for your invitation</div>
          {rows.length === 0 ? (
            <div className="spp-empty">Only the &ldquo;Pay via WhatsApp&rdquo; button is shown.</div>
          ) : (
            rows.map((r) => (
              <div key={r.title} className="spp-acc">
                <b>{r.title}</b>
                {r.lines.filter(([, val]) => val).map(([label, val]) => (
                  <div key={label} className="spp-line">
                    <span>{label}</span>
                    <code>{val}</code>
                    <IconCopy size={14} aria-hidden />
                  </div>
                ))}
              </div>
            ))
          )}
          <div className="spp-btn">I&apos;ve paid, check my payment</div>
        </div>
      </div>
    </div>
  );
}
