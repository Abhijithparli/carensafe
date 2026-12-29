-- Manual bonus adjustments.
--
-- An admin can add to, or deduct from, what a member is owed. Every adjustment is a NEW level_bonuses row (kind
-- 'adjustment') with a signed amount, a reason and who made it; existing rows are never edited. Being in the same ledger,
-- adjustments count in the member's totals and are settled by the next payout like any other bonus.
-- An adjustment can point at the order it corrects; it has no product, buyer or role.
ALTER TABLE level_bonuses
    ADD COLUMN kind        text NOT NULL DEFAULT 'order' CHECK (kind IN ('order', 'adjustment')),
    ADD COLUMN note        text,
    ADD COLUMN created_by  text REFERENCES users (id) ON DELETE SET NULL,
    ALTER COLUMN order_id DROP NOT NULL,
    ALTER COLUMN order_item_id DROP NOT NULL,
    ALTER COLUMN product_id DROP NOT NULL,
    ALTER COLUMN product_name DROP NOT NULL,
    ALTER COLUMN quantity DROP NOT NULL,
    ALTER COLUMN buyer_id DROP NOT NULL,
    -- Signed amounts are for adjustments only (level_bonuses_shape_check below)
    DROP CONSTRAINT level_bonuses_own_paise_check,
    DROP CONSTRAINT level_bonuses_amount_paise_check;

-- amount_paise = own_paise + compressed_paise still holds: an adjustment is all own_paise
ALTER TABLE level_bonuses ADD CONSTRAINT level_bonuses_shape_check CHECK (
    CASE kind
        WHEN 'order' THEN
            order_id IS NOT NULL AND order_item_id IS NOT NULL AND product_id IS NOT NULL AND product_name IS NOT NULL
            AND quantity IS NOT NULL AND buyer_id IS NOT NULL AND own_paise >= 0 AND amount_paise > 0
        ELSE
            earner_id IS NOT NULL AND amount_paise <> 0 AND compressed_paise = 0 AND btrim(COALESCE(note, '')) <> ''
    END
);
