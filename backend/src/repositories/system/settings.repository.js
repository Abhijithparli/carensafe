const { query } = require('../../db');

const toShippingSettings = (row) => ({
    shippingFee: row.shipping_fee,
    freeShippingMinQty: row.free_shipping_min_qty,
    freeShippingMinAmount: row.free_shipping_min_amount,
    updatedAt: row.updated_at
});

// The single store_settings row (migration 008)
class SettingsRepository {
    async getShipping(session) {
        const { rows } = await query('SELECT * FROM store_settings WHERE id', [], session);
        return rows[0] ? toShippingSettings(rows[0]) : null;
    }

    // { shippingFee, freeShippingMinQty, freeShippingMinAmount } (null turns a free-shipping rule off)
    async updateShipping({ shippingFee, freeShippingMinQty, freeShippingMinAmount }, session) {
        const { rows } = await query(
            `INSERT INTO store_settings (id, shipping_fee, free_shipping_min_qty, free_shipping_min_amount)
             VALUES (true, $1, $2, $3)
             ON CONFLICT (id) DO UPDATE SET shipping_fee = EXCLUDED.shipping_fee,
                 free_shipping_min_qty = EXCLUDED.free_shipping_min_qty,
                 free_shipping_min_amount = EXCLUDED.free_shipping_min_amount
             RETURNING *`,
            [shippingFee, freeShippingMinQty, freeShippingMinAmount],
            session
        );
        return toShippingSettings(rows[0]);
    }
}

module.exports = new SettingsRepository();
