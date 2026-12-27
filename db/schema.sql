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

-- Each guest gets a private link /i/<invitation code>/<guest code> showing only their events.
CREATE TABLE IF NOT EXISTS guests (
  id            CHAR(36)     NOT NULL PRIMARY KEY,
  invitation_id CHAR(36)     NOT NULL,
  code          VARCHAR(16)  NOT NULL UNIQUE,
  name          VARCHAR(80)  NOT NULL,
  phone         VARCHAR(20)  NOT NULL DEFAULT '',
  events        TEXT         NOT NULL,             -- JSON array of event keys, e.g. ["mehndi","nikah"]
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX guests_invitation (invitation_id, created_at),
  CONSTRAINT guests_invitation_fk FOREIGN KEY (invitation_id) REFERENCES invitations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Replies from guests. A guest with a private link has one reply they can change;
-- replies from the general link have no guest_id.
CREATE TABLE IF NOT EXISTS rsvps (
  id            CHAR(36)     NOT NULL PRIMARY KEY,
  invitation_id CHAR(36)     NOT NULL,
  guest_id      CHAR(36)     NULL UNIQUE,
  name          VARCHAR(80)  NOT NULL,
  attending     TINYINT(1)   NOT NULL,
  events        TEXT         NOT NULL,             -- JSON array of event keys they are coming to
  party         TINYINT UNSIGNED NOT NULL DEFAULT 1,
  message       VARCHAR(500) NOT NULL DEFAULT '',  -- their dua / wishes
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX rsvps_invitation (invitation_id, created_at),
  CONSTRAINT rsvps_invitation_fk FOREIGN KEY (invitation_id) REFERENCES invitations (id) ON DELETE CASCADE,
  CONSTRAINT rsvps_guest_fk FOREIGN KEY (guest_id) REFERENCES guests (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- A payment a customer says they made (bank transfer, Easypaisa, JazzCash), or one the admin records.
-- Approving it marks the invitation as paid.
CREATE TABLE IF NOT EXISTS payments (
  id            CHAR(36)     NOT NULL PRIMARY KEY,
  invitation_id CHAR(36)     NOT NULL,
  method        VARCHAR(20)  NOT NULL,             -- bank | easypaisa | jazzcash | cash | other
  amount        INT UNSIGNED NOT NULL,
  reference     VARCHAR(100) NOT NULL DEFAULT '',  -- transaction ID the customer gives
  payer_name    VARCHAR(80)  NOT NULL DEFAULT '',
  status        VARCHAR(10)  NOT NULL DEFAULT 'pending',  -- pending | approved | rejected
  note          VARCHAR(200) NOT NULL DEFAULT '',  -- reason shown to the customer when rejected
  decided_by    VARCHAR(254) NULL,
  decided_at    DATETIME     NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX payments_invitation (invitation_id, created_at),
  INDEX payments_status (status, created_at),
  CONSTRAINT payments_invitation_fk FOREIGN KEY (invitation_id) REFERENCES invitations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Settings the admin edits in the admin panel (payment accounts).
CREATE TABLE IF NOT EXISTS settings (
  k          VARCHAR(64)  NOT NULL PRIMARY KEY,
  v          TEXT         NOT NULL,
  updated_by VARCHAR(254) NULL,
  updated_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Admin panel accounts (username + password) and their sessions.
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

-- Plans (see db/migrations/006_plans.sql)
ALTER TABLE invitations ADD COLUMN IF NOT EXISTS plan VARCHAR(12) NULL;
ALTER TABLE invitations ADD COLUMN IF NOT EXISTS setup_help TINYINT(1) NOT NULL DEFAULT 0;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS plan VARCHAR(12) NULL;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS setup_help TINYINT(1) NOT NULL DEFAULT 0;

-- Customer WhatsApp number and receipt upload (migration 007).
ALTER TABLE payments ADD COLUMN IF NOT EXISTS phone VARCHAR(20) NOT NULL DEFAULT '';
ALTER TABLE payments ADD COLUMN IF NOT EXISTS receipt MEDIUMBLOB NULL;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS receipt_type VARCHAR(40) NULL;

-- Blessings guests send from the end of the invitation.
CREATE TABLE IF NOT EXISTS blessings (
  id            CHAR(36)     NOT NULL PRIMARY KEY,
  invitation_id CHAR(36)     NOT NULL,
  guest_id      CHAR(36)     NULL,
  name          VARCHAR(80)  NOT NULL,
  message       VARCHAR(500) NOT NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX blessings_invitation (invitation_id, created_at),
  CONSTRAINT blessings_invitation_fk FOREIGN KEY (invitation_id) REFERENCES invitations (id) ON DELETE CASCADE,
  CONSTRAINT blessings_guest_fk FOREIGN KEY (guest_id) REFERENCES guests (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Photo gallery pictures for an invitation.
CREATE TABLE IF NOT EXISTS photos (
  id            CHAR(36)     NOT NULL PRIMARY KEY,
  invitation_id CHAR(36)     NOT NULL,
  caption       VARCHAR(80)  NOT NULL DEFAULT '',
  sort          INT          NOT NULL DEFAULT 0,
  bytes         MEDIUMBLOB   NOT NULL,
  type          VARCHAR(20)  NOT NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX photos_invitation (invitation_id, sort),
  CONSTRAINT photos_invitation_fk FOREIGN KEY (invitation_id) REFERENCES invitations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
