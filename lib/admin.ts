import "server-only";
import { randomBytes, randomUUID, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { hmac } from "@/lib/auth";
import { dbConfigured, execute, query } from "@/lib/db";

/**
 * Admin panel accounts. Completely separate from customer logins: username + password,
 * their own table, their own session cookie.
 */
const COOKIE = "dn_admin";
const SESSION_HOURS = 12;
const MAX_FAILS = 5;
const LOCK_MINUTES = 15;
export const MIN_PASSWORD = 10;

export type Admin = { id: string; username: string; name: string };
type Result = { ok: true } | { ok: false; error: string };

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number, opts: object) => Promise<Buffer>;
const PARAMS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64, PARAMS);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}

async function checkPassword(password: string, stored: string) {
  const [kind, salt, key] = stored.split("$");
  if (kind !== "scrypt" || !salt || !key) return false;
  const want = Buffer.from(key, "base64");
  const got = await scrypt(password, Buffer.from(salt, "base64"), want.length, PARAMS);
  return got.length === want.length && timingSafeEqual(got, want);
}

// Checked when the username doesn't exist, so a wrong username takes as long as a wrong password.
const DUMMY = "scrypt$AAAAAAAAAAAAAAAAAAAAAA==$" + Buffer.alloc(64).toString("base64");
const tokenHash = (token: string) => hmac("admin:" + token);

export function cleanUsername(raw: unknown) {
  const u = String(raw ?? "").trim().toLowerCase();
  return /^[a-z0-9._-]{3,40}$/.test(u) ? u : null;
}

export function passwordProblem(pw: string) {
  if (pw.length < MIN_PASSWORD) return `Password must be at least ${MIN_PASSWORD} characters.`;
  if (pw.length > 200) return "Password is too long.";
  return null;
}

export function isMissingAdmins(err: unknown) {
  const e = err as { code?: string; errno?: number; sqlMessage?: string };
  return (e?.code === "ER_NO_SUCH_TABLE" || e?.errno === 1146) && /admin/.test(e?.sqlMessage ?? "admin");
}

/** Number of admins, or null when the admins table doesn't exist yet. */
export async function adminCount(): Promise<number | null> {
  if (!dbConfigured) return null;
  try {
    const [r] = await query<{ n: number }>("SELECT COUNT(*) AS n FROM admins");
    return Number(r.n);
  } catch (err) {
    if (isMissingAdmins(err)) return null;
    throw err;
  }
}

async function startSession(adminId: string) {
  const token = randomBytes(32).toString("base64url");
  await execute(
    `INSERT INTO admin_sessions (token_hash, admin_id, expires_at) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL ${SESSION_HOURS} HOUR)`,
    [tokenHash(token), adminId],
  );
  await execute("DELETE FROM admin_sessions WHERE expires_at < UTC_TIMESTAMP()");
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
}

const WRONG = "Wrong username or password.";

export async function adminLogin(rawUser: unknown, rawPassword: unknown): Promise<Result> {
  if (!dbConfigured) return { ok: false, error: "The database is not connected." };
  const username = cleanUsername(rawUser);
  const password = String(rawPassword ?? "").slice(0, 200);
  let row: { id: string; password_hash: string; locked: number } | undefined;
  try {
    [row] = username
      ? await query<{ id: string; password_hash: string; locked: number }>(
          "SELECT id, password_hash, (locked_until IS NOT NULL AND locked_until > UTC_TIMESTAMP()) AS locked FROM admins WHERE username = ?",
          [username],
        )
      : [];
  } catch (err) {
    if (isMissingAdmins(err)) return { ok: false, error: "Run db/migrations/005_admins.sql on the database first." };
    throw err;
  }
  const ok = await checkPassword(password, row?.password_hash ?? DUMMY);
  if (!row) return { ok: false, error: WRONG };
  if (Number(row.locked)) return { ok: false, error: `Too many wrong tries. This account is locked for ${LOCK_MINUTES} minutes.` };
  if (!ok) {
    await execute(
      `UPDATE admins SET locked_until = CASE WHEN failed_count + 1 >= ? THEN UTC_TIMESTAMP() + INTERVAL ${LOCK_MINUTES} MINUTE ELSE locked_until END,
         failed_count = CASE WHEN failed_count + 1 >= ? THEN 0 ELSE failed_count + 1 END
       WHERE id = ?`,
      [MAX_FAILS, MAX_FAILS, row.id],
    );
    return { ok: false, error: WRONG };
  }
  await execute("UPDATE admins SET failed_count = 0, locked_until = NULL, last_login_at = UTC_TIMESTAMP() WHERE id = ?", [row.id]);
  await startSession(row.id);
  return { ok: true };
}

/**
 * One-time keys that allow creating the first admin: the ADMIN_SETUP_KEY environment variable,
 * or a row in the settings table (k = 'admin_setup_key'), which can be added from the database's SQL editor.
 * Keys shorter than 12 characters are ignored.
 */
export async function setupKeys(): Promise<string[]> {
  const keys = [process.env.ADMIN_SETUP_KEY ?? ""];
  if (dbConfigured) {
    try {
      const [row] = await query<{ v: string }>("SELECT v FROM settings WHERE k = 'admin_setup_key'");
      if (row) keys.push(row.v.trim());
    } catch (err) {
      const e = err as { code?: string; errno?: number };
      if (!(e?.code === "ER_NO_SUCH_TABLE" || e?.errno === 1146)) throw err;
    }
  }
  return keys.filter((k) => k.length >= 12);
}

/** Creates the very first admin. Needs a setup key and works only while there are no admins. */
export async function createFirstAdmin(key: unknown, rawUser: unknown, name: unknown, rawPassword: unknown): Promise<Result> {
  const keys = await setupKeys();
  if (keys.length === 0) return { ok: false, error: "Setup is switched off. Add a setup key first (see the steps on this page)." };
  const given = Buffer.from(hmac("setup:" + String(key ?? "")));
  const match = keys.some((k) => timingSafeEqual(given, Buffer.from(hmac("setup:" + k))));
  if (!match) return { ok: false, error: "The setup key is not correct." };
  const count = await adminCount();
  if (count === null) return { ok: false, error: "Run db/migrations/005_admins.sql on the database first." };
  if (count > 0) return { ok: false, error: "An admin already exists. Log in instead." };
  const username = cleanUsername(rawUser);
  if (!username) return { ok: false, error: "Username: 3–40 letters, numbers, dot, dash or underscore." };
  const password = String(rawPassword ?? "");
  const problem = passwordProblem(password);
  if (problem) return { ok: false, error: problem };
  const id = randomUUID();
  await execute("INSERT INTO admins (id, username, name, password_hash) VALUES (?, ?, ?, ?)", [
    id,
    username,
    String(name ?? "").trim().slice(0, 80),
    await hashPassword(password),
  ]);
  // Two people racing the setup page: only the first one stays.
  const [first] = await query<{ id: string }>("SELECT id FROM admins ORDER BY created_at, id LIMIT 1");
  if (first.id !== id) {
    await execute("DELETE FROM admins WHERE id = ?", [id]);
    return { ok: false, error: "An admin already exists. Log in instead." };
  }
  // The one-time key in the database has done its job.
  await execute("DELETE FROM settings WHERE k = 'admin_setup_key'").catch(() => undefined);
  await startSession(id);
  return { ok: true };
}

/** The logged-in admin, or null. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !dbConfigured) return null;
  try {
    const [row] = await query<Admin>(
      `SELECT a.id, a.username, a.name FROM admin_sessions s JOIN admins a ON a.id = s.admin_id
       WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP()`,
      [tokenHash(token)],
    );
    return row ?? null;
  } catch (err) {
    if (isMissingAdmins(err)) return null;
    throw err;
  }
});

/** For admin pages: anyone not logged in as an admin goes to the admin login page. */
export async function requireAdmin(next = "/admin") {
  const admin = await getAdmin();
  if (!admin) redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  return admin;
}

export async function adminLogout() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token && dbConfigured) {
    try {
      await execute("DELETE FROM admin_sessions WHERE token_hash = ?", [tokenHash(token)]);
    } catch (err) {
      if (!isMissingAdmins(err)) throw err;
    }
  }
  store.delete(COOKIE);
}

/** Changes the admin's own password after checking the current one, and signs out their other sessions. */
export async function changePassword(admin: Admin, current: unknown, next: unknown): Promise<Result> {
  const [row] = await query<{ password_hash: string }>("SELECT password_hash FROM admins WHERE id = ?", [admin.id]);
  if (!row || !(await checkPassword(String(current ?? "").slice(0, 200), row.password_hash))) return { ok: false, error: "Your current password is not correct." };
  const pw = String(next ?? "");
  const problem = passwordProblem(pw);
  if (problem) return { ok: false, error: problem };
  await execute("UPDATE admins SET password_hash = ? WHERE id = ?", [await hashPassword(pw), admin.id]);
  const token = (await cookies()).get(COOKIE)?.value ?? "";
  await execute("DELETE FROM admin_sessions WHERE admin_id = ? AND token_hash <> ?", [admin.id, tokenHash(token)]);
  return { ok: true };
}

/** Where to go after logging in: only an admin page, never another site. */
export function safeNext(raw: unknown) {
  const n = String(raw ?? "");
  return /^\/admin(\/[A-Za-z0-9/_.-]*)?(\?[A-Za-z0-9_=&%.+-]*)?$/.test(n) && !n.includes("//") && !n.startsWith("/admin/login") ? n : "/admin";
}
