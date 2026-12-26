-- Blessings: short duas guests send from the end of the invitation ("Send a blessing").
-- Run once on an existing database (TiDB Cloud: SQL Editor, after USE dawatnama; cPanel: phpMyAdmin → SQL tab).
-- Safe to run again: it only creates the table if it does not exist yet.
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
