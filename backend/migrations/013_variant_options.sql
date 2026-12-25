-- Products sold in option combinations (e.g. Type × Pack). Purely additive: every existing product keeps
-- options = [] and every existing variant keeps its id, so carts, wishlists and orders are untouched.
--
-- A combination is a normal product_variants row (own id, price, stock, images) whose option_values holds one value per
-- group of products.options, in the same order.

-- [{ name: 'Type', values: ['Herbal Cooling', 'Non-Cooling'] }, ...]; [] = a simple product
ALTER TABLE products ADD COLUMN options jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(options) = 'array');

ALTER TABLE product_variants
    ADD COLUMN option_values text[] NOT NULL DEFAULT '{}',
    -- What's inside, shown to customers: "L 20 + XL 10 + XXL 10 = 40 Nos."
    ADD COLUMN contents text,
    ADD COLUMN pieces integer CHECK (pieces > 0),
    -- NULL: no MRP set, the price is shown without a discount
    ADD COLUMN mrp numeric(12, 2) CHECK (mrp >= 0),
    ADD COLUMN sku text,
    ADD COLUMN note text;

CREATE UNIQUE INDEX product_variants_option_values_key ON product_variants (product_id, option_values)
    WHERE cardinality(option_values) > 0;
CREATE UNIQUE INDEX product_variants_sku_key ON product_variants (lower(sku)) WHERE sku IS NOT NULL;

-- Snapshot of the variant's contents at order time (NULL on every order placed before this)
ALTER TABLE order_items ADD COLUMN contents text;
