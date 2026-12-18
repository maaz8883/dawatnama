import "server-only";
import mysql from "mysql2/promise";

// Database settings come from environment variables (cPanel → Setup Node.js App → Environment variables):
// DB_HOST (usually localhost), DB_PORT (3306), DB_NAME, DB_USER, DB_PASSWORD
// DB_SSL=true for cloud databases that require an encrypted connection (e.g. TiDB Cloud during development).
export const dbConfigured = Boolean(process.env.DB_NAME && process.env.DB_USER);

const globalForDb = globalThis as unknown as { dawatnamaPool?: mysql.Pool };

function createPool() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    charset: "utf8mb4",
    timezone: "Z",
    connectionLimit: 5, // shared hosting allows only a few connections
    waitForConnections: true,
    enableKeepAlive: true,
    ...(process.env.DB_SSL === "true" ? { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true } } : {}),
  });
  // Store and compare all times in UTC.
  pool.on("connection", (conn) => {
    conn.query("SET time_zone = '+00:00'");
  });
  return pool;
}

export function db() {
  if (!dbConfigured) throw new Error("Database is not configured");
  globalForDb.dawatnamaPool ??= createPool();
  return globalForDb.dawatnamaPool;
}

/** Runs a query and returns its rows. Always pass values as params, never inside the SQL string. */
export async function query<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const [rows] = await db().query(sql, params);
  return rows as T[];
}

export async function execute(sql: string, params: unknown[] = []) {
  const [result] = await db().execute(sql, params as never[]);
  return result as mysql.ResultSetHeader;
}
