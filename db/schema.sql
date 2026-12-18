-- Dawatnama database (MySQL / MariaDB).
-- cPanel: create the database and user in "MySQL Databases", then open phpMyAdmin,
-- select the database, go to the "Import" tab, choose this file and press "Go" (or paste it in the "SQL" tab).
-- Safe to run again: it only creates tables that do not exist yet.

CREATE TABLE IF NOT EXISTS users (
  id          CHAR(36)     NOT NULL PRIMARY KEY,
  email       VARCHAR(254) NOT NULL UNIQUE,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One-time 6-digit login codes sent by email. Only a hash of the code is stored.
CREATE TABLE IF NOT EXISTS login_codes (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email       VARCHAR(254) NOT NULL,
  code_hash   CHAR(64)     NOT NULL,
  attempts    TINYINT UNSIGNED NOT NULL DEFAULT 0,
  used        TINYINT(1)   NOT NULL DEFAULT 0,
  expires_at  DATETIME     NOT NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX login_codes_email (email, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Logged-in browsers. The cookie holds a random token; only its hash is stored here.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash  CHAR(64)     NOT NULL PRIMARY KEY,
  user_id     CHAR(36)     NOT NULL,
  expires_at  DATETIME     NOT NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX sessions_user (user_id),
  CONSTRAINT sessions_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One row per invitation a customer creates.
-- To confirm a payment: phpMyAdmin → invitations → find the row by its `code` → set `paid` to 1.
CREATE TABLE IF NOT EXISTS invitations (
  id           CHAR(36)     NOT NULL PRIMARY KEY,
  user_id      CHAR(36)     NOT NULL,
  design_slug  VARCHAR(60)  NOT NULL,
  code         VARCHAR(16)  NOT NULL UNIQUE,      -- public link: /i/<code>
  data         LONGTEXT     NOT NULL CHECK (JSON_VALID(data)),
  paid         TINYINT(1)   NOT NULL DEFAULT 0,   -- set by the business only
  status       ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
  published_at DATETIME     NULL,
  expires_at   DATETIME     NULL,                 -- optional: link stops working after this
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX invitations_user (user_id, updated_at),
  CONSTRAINT invitations_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
