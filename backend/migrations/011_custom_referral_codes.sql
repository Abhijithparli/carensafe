-- Custom referral codes: members can choose their own code (e.g. PRIYA2026) instead of the generated one.
-- Codes are stored upper-case, so the unique index users_referral_code_key keeps them unique regardless of case.
-- Generated codes (8 characters without look-alikes) still match the new rule.
ALTER TABLE users DROP CONSTRAINT users_referral_code_check;
ALTER TABLE users ADD CONSTRAINT users_referral_code_check CHECK (referral_code ~ '^[A-Z0-9]{4,20}$');
