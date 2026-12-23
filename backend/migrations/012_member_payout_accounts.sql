-- Bank details for paying network members their level bonus (Admin › Network › member › Payout). Entered by admins only.
-- The account number is encrypted by the API (AES-256-GCM, key PAYOUT_DETAILS_KEY); only its last 4 digits are stored
-- in the clear, for display. Numbered 012 so it never collides with 011 on another branch.
CREATE TABLE member_payout_accounts (
    user_id                  text PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    account_holder_name      text NOT NULL CHECK (btrim(account_holder_name) <> '' AND length(account_holder_name) <= 100),
    account_number_encrypted text NOT NULL,
    account_number_last4     text NOT NULL CHECK (account_number_last4 ~ '^[0-9]{4}$'),
    ifsc                     text NOT NULL CHECK (ifsc ~ '^[A-Z]{4}0[A-Z0-9]{6}$'),
    bank_name                text CHECK (bank_name IS NULL OR length(bank_name) <= 100),
    branch                   text CHECK (branch IS NULL OR length(branch) <= 100),
    updated_by               text REFERENCES users (id) ON DELETE SET NULL,
    created_at               timestamptz NOT NULL DEFAULT now(),
    updated_at               timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER member_payout_accounts_set_updated_at
    BEFORE UPDATE ON member_payout_accounts
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
