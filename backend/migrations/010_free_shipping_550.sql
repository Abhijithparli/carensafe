-- Free delivery on pads from ₹550 (was ₹399), the same as the company website. Only changes the old default, so a
-- value the admin already changed in Admin › Settings is kept.
UPDATE store_settings SET free_shipping_min_amount = 550 WHERE free_shipping_min_amount = 399;
