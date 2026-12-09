-- Level bonus with dynamic compression.
--
-- Admins set, per product, a fixed amount per unit for each network role. When an order is confirmed, the buyer's
-- upline is walked role by role from the buyer upward: the nearest upline member holding each role gets that role's
-- amount × quantity; a role nobody in the upline holds passes its amount to the next role up that is present
-- (compression). What is left above the top-most member stays with the company ("unallocated").
-- Bonuses are credited to the earner's wallet at once; an admin later settles a member's whole unpaid amount in one
-- payout ("Mark as paid"), which takes it back out of the wallet.

-- Amount per unit (paise) a role earns from one product sold in its downline
CREATE TABLE product_bonus_rules (
    product_id    text NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    role_id       text NOT NULL REFERENCES network_roles (id) ON DELETE CASCADE,
    amount_paise  bigint NOT NULL CHECK (amount_paise > 0),
    updated_at    timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    PRIMARY KEY (product_id, role_id)
);
CREATE INDEX product_bonus_rules_role_idx ON product_bonus_rules (role_id);

-- Admin payouts: each settles every unpaid bonus of one member, in full
CREATE TABLE bonus_payouts (
    id                     text PRIMARY KEY DEFAULT gen_object_id(),
    user_id                text NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    amount_paise           bigint NOT NULL CHECK (amount_paise > 0),
    bonus_count            integer NOT NULL CHECK (bonus_count > 0),
    note                   text,
    created_by             text REFERENCES users (id) ON DELETE SET NULL,
    wallet_transaction_id  text REFERENCES wallet_transactions (id) ON DELETE SET NULL,
    created_at             timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now())
);
CREATE INDEX bonus_payouts_user_idx ON bonus_payouts (user_id, created_at DESC);

-- One row per earner per order line (status credited → paid), plus one 'unallocated' row per line for what compression
-- couldn't place. The upline is a snapshot of the tree when the order was confirmed.
CREATE TABLE level_bonuses (
    id                     text PRIMARY KEY DEFAULT gen_object_id(),
    order_id               text NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    order_item_id          text NOT NULL,
    product_id             text NOT NULL,
    product_name           text NOT NULL,
    quantity               integer NOT NULL CHECK (quantity >= 1),
    buyer_id               text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- NULL for an unallocated row
    earner_id              text REFERENCES users (id) ON DELETE CASCADE,
    role_id                text REFERENCES network_roles (id) ON DELETE SET NULL,
    role_name              text,
    -- The earner's own role amount × quantity, what compression added from roles below, and their sum
    own_paise              bigint NOT NULL DEFAULT 0 CHECK (own_paise >= 0),
    compressed_paise       bigint NOT NULL DEFAULT 0 CHECK (compressed_paise >= 0),
    amount_paise           bigint NOT NULL CHECK (amount_paise > 0),
    -- [{ roleId, roleName, perUnitPaise, amountPaise, compressed }]: which role amounts make up this row
    breakdown              jsonb NOT NULL DEFAULT '[]'::jsonb,
    status                 text NOT NULL CHECK (status IN ('credited', 'paid', 'unallocated')),
    wallet_transaction_id  text REFERENCES wallet_transactions (id) ON DELETE SET NULL,
    payout_id              text REFERENCES bonus_payouts (id) ON DELETE SET NULL,
    -- bonus:<itemId>:<earnerId | unallocated>: one row per earner per line, however often the order is confirmed
    idempotency_key        text NOT NULL,
    created_at             timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    paid_at                timestamptz,
    CONSTRAINT level_bonuses_idempotency_key_key UNIQUE (idempotency_key),
    CHECK ((status = 'unallocated') = (earner_id IS NULL)),
    CHECK (amount_paise = own_paise + compressed_paise)
);
CREATE INDEX level_bonuses_earner_idx ON level_bonuses (earner_id, status, created_at DESC) WHERE earner_id IS NOT NULL;
CREATE INDEX level_bonuses_order_idx ON level_bonuses (order_id);
CREATE INDEX level_bonuses_created_idx ON level_bonuses (created_at DESC);

-- Wallet ledger: bonus credits and payout debits get their own sources
ALTER TABLE wallet_transactions DROP CONSTRAINT wallet_transactions_source_check;
ALTER TABLE wallet_transactions ADD CONSTRAINT wallet_transactions_source_check
    CHECK (source IN ('refund', 'topup', 'order_payment', 'adjustment', 'level_bonus', 'bonus_payout'));
