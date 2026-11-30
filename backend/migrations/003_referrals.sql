-- Referrals (affiliate links): network members share a personal code / link; customers who sign up through it are
-- recorded as referred by that member and placed under them in the network with the role marked as the referral role.

ALTER TABLE users
    -- Personal code of a referrer (generated on first use), e.g. 7KQ2M9XA
    ADD COLUMN referral_code text CHECK (referral_code ~ '^[A-HJ-NP-Z2-9]{8}$'),
    -- Who referred this account (kept even if the referrer later leaves the network)
    ADD COLUMN referred_by text REFERENCES users (id) ON DELETE SET NULL,
    ADD COLUMN referred_at timestamptz,
    ADD CONSTRAINT users_not_self_referred CHECK (referred_by IS DISTINCT FROM id);

CREATE UNIQUE INDEX users_referral_code_key ON users (referral_code) WHERE referral_code IS NOT NULL;
CREATE INDEX users_referred_by_idx ON users (referred_by, referred_at DESC) WHERE referred_by IS NOT NULL;

-- The role referred customers get when placed under their referrer. At most one role carries it.
ALTER TABLE network_roles ADD COLUMN is_referral_role boolean NOT NULL DEFAULT false;
CREATE UNIQUE INDEX network_roles_one_referral_role_idx ON network_roles ((true)) WHERE is_referral_role;
