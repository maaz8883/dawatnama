import "server-only";
import nodemailer from "nodemailer";
import { site } from "@/lib/site";

// Email settings from cPanel → Email Accounts → (your account) → Connect Devices:
// SMTP_HOST (e.g. mail.dawatnama.pk), SMTP_PORT (465), SMTP_USER (full email address), SMTP_PASS, MAIL_FROM (optional)
const configured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const transport = configured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 465),
      secure: Number(process.env.SMTP_PORT || 465) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

export async function sendLoginCode(email: string, code: string) {
  const subject = `${code} is your ${site.name} login code`;
  const text = `Assalam o Alaikum,\n\nYour ${site.name} login code is: ${code}\n\nIt expires in 10 minutes. If you didn't ask for it, you can ignore this email.\n\n${site.name}`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:460px;margin:auto;padding:24px;color:#2a1f1d">
<h2 style="color:#7a1f3d;margin:0 0 16px">${site.name}</h2>
<p>Assalam o Alaikum,</p><p>Your login code is:</p>
<p style="font-size:32px;font-weight:bold;letter-spacing:8px;margin:16px 0">${code}</p>
<p style="color:#6f625c">It expires in 10 minutes. If you didn't ask for it, you can ignore this email.</p></div>`;

  if (!transport) {
    if (process.env.NODE_ENV !== "production" || process.env.MAIL_DEV_LOG === "1") {
      console.log(`[mail] login code for ${email}: ${code}`);
      return;
    }
    throw new Error("Email (SMTP) is not configured");
  }
  await transport.sendMail({
    from: process.env.MAIL_FROM || `${site.name} <${process.env.SMTP_USER}>`,
    to: email,
    subject,
    text,
    html,
  });
}
