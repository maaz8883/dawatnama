-- Checkout without a separate login: the customer's WhatsApp number and a receipt screenshot (or PDF)
-- are kept with each payment. Run once on an existing database (TiDB Cloud: SQL Editor, after USE dawatnama;).
-- Safe to run again.
ALTER TABLE payments ADD COLUMN IF NOT EXISTS phone VARCHAR(20) NOT NULL DEFAULT '';
ALTER TABLE payments ADD COLUMN IF NOT EXISTS receipt MEDIUMBLOB NULL;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS receipt_type VARCHAR(40) NULL;
