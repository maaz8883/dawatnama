-- Phase 4 (part 1): manual payments and the admin panel.
-- Run once on an existing database (TiDB Cloud: SQL Editor; cPanel: phpMyAdmin → SQL tab). Safe to run again.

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
