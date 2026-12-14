-- Shipping set by the admin (Admin › Settings) instead of config/shipping.js, plus a per-product shipping switch.
-- store_settings has exactly one row (id is always true).
CREATE TABLE store_settings (
    id                        boolean PRIMARY KEY DEFAULT true CHECK (id),
    -- Flat fee per order, in rupees, charged when any item has charges_shipping and no free-shipping rule is met
    shipping_fee              numeric(12, 2) NOT NULL DEFAULT 50 CHECK (shipping_fee >= 0),
    -- Free shipping from this many units in the cart (all items count); NULL = rule off
    free_shipping_min_qty     integer CHECK (free_shipping_min_qty > 0),
    -- Free shipping from this cart subtotal, in rupees; NULL = rule off
    free_shipping_min_amount  numeric(12, 2) CHECK (free_shipping_min_amount > 0),
    created_at                timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    updated_at                timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now())
);
CREATE TRIGGER store_settings_updated_at BEFORE UPDATE ON store_settings FOR EACH ROW EXECUTE FUNCTION set_updated_at();

INSERT INTO store_settings (shipping_fee, free_shipping_min_qty, free_shipping_min_amount) VALUES (50, NULL, 399);

-- Off: the product never makes an order pay the shipping fee
ALTER TABLE products ADD COLUMN charges_shipping boolean NOT NULL DEFAULT true;
