-- Phase 3: per-guest links and RSVPs.
-- Run this once on a database that already has the Phase 2 tables
-- (TiDB Cloud: SQL Editor, choose the dawatnama database; cPanel: phpMyAdmin → SQL tab).
-- Safe to run again: it only creates tables that do not exist yet.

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
