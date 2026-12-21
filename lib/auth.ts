import "server-only";
import { createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { dbConfigured, execute, query } from "@/lib/db";
import { sendLoginCode } from "@/lib/mail";

const COOKIE = "dn_session";
const SESSION_DAYS = 30;
const CODE_MINUTES = 10;
const MAX_CODES_PER_HOUR = 5;
const MAX_ATTEMPTS = 5;

export type User = { id: string; email: string };

function secret() {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET must be set (at least 32 characters)");
  return "dev-only-secret-dev-only-secret-dev-only";
}

export const hmac = (value: string) => createHmac("sha256", secret()).update(value).digest("hex");

export function normaliseEmail(email: string) {
  const e = email.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 254 ? e : null;
}

/** Emails a 6-digit login code. */
export async function requestLoginCode(rawEmail: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const email = normaliseEmail(rawEmail);
  if (!email) return { ok: false, error: "Please enter a valid email address." };

  const [{ n }] = await query<{ n: number }>(
    "SELECT COUNT(*) AS n FROM login_codes WHERE email = ? AND created_at > UTC_TIMESTAMP() - INTERVAL 1 HOUR",
    [email],
  );
  if (Number(n) >= MAX_CODES_PER_HOUR) return { ok: false, error: "Too many codes requested. Please try again in an hour." };

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await execute(
    `INSERT INTO login_codes (email, code_hash, expires_at) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL ${CODE_MINUTES} MINUTE)`,
    [email, hmac(`${email}:${code}`)],
  );
  try {
    await sendLoginCode(email, code);
  } catch (err) {
    console.error("[auth] could not send login email", err);
    return { ok: false, error: "We couldn't send the email right now. Please try again, or order on WhatsApp." };
  }
  // Old codes are no longer needed.
  await execute("DELETE FROM login_codes WHERE created_at < UTC_TIMESTAMP() - INTERVAL 1 DAY");
  return { ok: true };
}

/** Checks the code, creates the account if needed and logs the browser in. */
export async function verifyLoginCode(rawEmail: string, rawCode: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const email = normaliseEmail(rawEmail);
  const code = rawCode.replace(/\D/g, "");
  if (!email || code.length !== 6) return { ok: false, error: "Enter the 6-digit code from the email." };

  const [row] = await query<{ id: number; code_hash: string; attempts: number }>(
    `SELECT id, code_hash, attempts FROM login_codes
     WHERE email = ? AND used = 0 AND expires_at > UTC_TIMESTAMP()
     ORDER BY id DESC LIMIT 1`,
    [email],
  );
  if (!row || row.attempts >= MAX_ATTEMPTS) {
    return { ok: false, error: "This code has expired. Please request a new one." };
  }
  await execute("UPDATE login_codes SET attempts = attempts + 1 WHERE id = ?", [row.id]);

  const expected = Buffer.from(row.code_hash, "hex");
  const given = Buffer.from(hmac(`${email}:${code}`), "hex");
  if (!timingSafeEqual(expected, given)) {
    const left = MAX_ATTEMPTS - row.attempts - 1;
    return { ok: false, error: left > 0 ? `That code is not right. ${left} tries left.` : "Too many wrong tries. Please request a new code." };
  }
  // Mark used only if nobody else used it in the meantime.
  const used = await execute("UPDATE login_codes SET used = 1 WHERE id = ? AND used = 0", [row.id]);
  if (used.affectedRows !== 1) return { ok: false, error: "This code was already used. Please request a new one." };

  await execute("INSERT IGNORE INTO users (id, email) VALUES (?, ?)", [randomUUID(), email]);
  const [user] = await query<{ id: string }>("SELECT id FROM users WHERE email = ?", [email]);
  await startSession(user.id);
  return { ok: true };
}

/** Logs this browser in as the given user. */
export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  await execute(
    `INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL ${SESSION_DAYS} DAY)`,
    [hmac(token), userId],
  );
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

/** The logged-in customer, or null. */
export const getUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !dbConfigured) return null;
  const [row] = await query<User>(
    `SELECT u.id, u.email FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP()`,
    [hmac(token)],
  );
  return row ?? null;
});

export async function signOut() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token && dbConfigured) await execute("DELETE FROM sessions WHERE token_hash = ?", [hmac(token)]);
  store.delete(COOKIE);
}
