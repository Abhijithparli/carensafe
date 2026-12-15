-- Default sponsor (Admin › Settings › Network): customers who sign up without a working referral link are placed under
-- this member with the referral role, so their orders earn level bonuses like referred customers' orders.
-- NULL = off. Cleared automatically if the account is deleted.
ALTER TABLE store_settings ADD COLUMN default_sponsor_user_id text REFERENCES users (id) ON DELETE SET NULL;
