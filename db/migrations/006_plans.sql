-- Plans: what the customer bought (Invitation, Invitation + Guest List, One Function) and set-up help.
-- Run once on an existing database (TiDB Cloud SQL Editor or phpMyAdmin), after USE dawatnama;
ALTER TABLE invitations ADD COLUMN IF NOT EXISTS plan VARCHAR(12) NULL;
ALTER TABLE invitations ADD COLUMN IF NOT EXISTS setup_help TINYINT(1) NOT NULL DEFAULT 0;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS plan VARCHAR(12) NULL;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS setup_help TINYINT(1) NOT NULL DEFAULT 0;
