-- Photo gallery ("Our Moments"): pictures a customer uploads for their invitation.
-- Run once on an existing database (TiDB Cloud: SQL Editor, after USE dawatnama; cPanel: phpMyAdmin → SQL tab).
-- Safe to run again: it only creates the table if it does not exist yet.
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
