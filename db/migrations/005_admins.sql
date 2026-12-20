-- Admin panel accounts: username + password, with their own sessions (separate from customer logins).
-- Run once on an existing database (TiDB Cloud SQL Editor or phpMyAdmin), after USE dawatnama;
-- Safe to run more than once. The first admin is created at /admin/setup (needs ADMIN_SETUP_KEY).
CREATE TABLE IF NOT EXISTS admins (
  id            CHAR(36)     NOT NULL PRIMARY KEY,
  username      VARCHAR(40)  NOT NULL,
  name          VARCHAR(80)  NOT NULL DEFAULT '',
  password_hash VARCHAR(200) NOT NULL,
  failed_count  INT UNSIGNED NOT NULL DEFAULT 0,
  locked_until  DATETIME     NULL,
  last_login_at DATETIME     NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY admins_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash CHAR(64) NOT NULL PRIMARY KEY,
  admin_id   CHAR(36) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX admin_sessions_admin (admin_id),
  CONSTRAINT admin_sessions_admin_fk FOREIGN KEY (admin_id) REFERENCES admins (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
