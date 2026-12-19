-- Phase 4 (part 2): site settings the admin edits from the admin panel (payment accounts).
-- Run once on an existing database (TiDB Cloud SQL Editor or phpMyAdmin), after USE dawatnama;
-- Safe to run more than once.
CREATE TABLE IF NOT EXISTS settings (
  k          VARCHAR(64)  NOT NULL PRIMARY KEY,
  v          TEXT         NOT NULL,
  updated_by VARCHAR(254) NULL,
  updated_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
