const { query } = require('../../db');
const productRepository = require('./product.repository');

const toItem = (row) => ({
    _id: row.id,
    product: row.product_id,
    variant: row.variant_id,
    quantity: row.quantity,
    addedAt: row.added_at
});

// A cart is the user's lines (newest last); `{ user, items: [] }` when empty
const loadCart = async (userId, session) => {
    const { rows } = await query(
        'SELECT * FROM cart_items WHERE user_id = $1 ORDER BY added_at ASC, id ASC',
        [String(userId)],
        session
    );
    return { user: String(userId), items: rows.map(toItem) };
};

class CartRepository {
    findByUser(userId) {
        return loadCart(userId);
    }

    // Each line's `product` is the product with its variants; a product that no longer exists stays `{ _id }`
    async findByUserWithProducts(userId) {
        const cart = await loadCart(userId);
        const ids = [...new Set(cart.items.map((item) => item.product))];
        const products = await Promise.all(ids.map((id) => productRepository.findById(id)));
        const byId = new Map(ids.map((id, index) => [id, products[index] || { _id: id }]));
        return { ...cart, items: cart.items.map((item) => ({ ...item, product: byId.get(item.product) })) };
    }

    // Adds a new line. A variant that's already a line fails with a unique violation
    // (cart_items_user_product_variant_key) instead of creating a second line.
    async pushItem(userId, item) {
        await query(
            `INSERT INTO cart_items (user_id, product_id, variant_id, quantity, added_at)
             VALUES ($1, $2, $3, $4, COALESCE($5, date_trunc('milliseconds', now())))`,
            [String(userId), String(item.product), String(item.variant), item.quantity, item.addedAt || null]
        );
        return loadCart(userId);
    }

    // null when the line isn't in this user's cart
    async updateItemQuantity(userId, itemId, quantity) {
        const { rowCount } = await query(
            'UPDATE cart_items SET quantity = $3 WHERE user_id = $1 AND id = $2',
            [String(userId), String(itemId), quantity]
        );
        return rowCount === 0 ? null : loadCart(userId);
    }

    // null when the line isn't in this user's cart
    async pullItem(userId, itemId) {
        const { rowCount } = await query('DELETE FROM cart_items WHERE user_id = $1 AND id = $2', [String(userId), String(itemId)]);
        return rowCount === 0 ? null : loadCart(userId);
    }

    // After an online payment: takes the bought quantities out of the cart (the cart may have changed while paying);
    // lines that reach 0 are removed. items: [{ product, variant, quantity }]
    async removePurchased(userId, items, session) {
        for (const item of items) {
            const params = [String(userId), String(item.product), String(item.variant), item.quantity];
            await query(
                'DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2 AND variant_id = $3 AND quantity <= $4',
                params,
                session
            );
            await query(
                'UPDATE cart_items SET quantity = quantity - $4 WHERE user_id = $1 AND product_id = $2 AND variant_id = $3',
                params,
                session
            );
        }
    }

    async clear(userId, session) {
        await query('DELETE FROM cart_items WHERE user_id = $1', [String(userId)], session);
    }

    // Any variant of the product when variantId is omitted
    async hasItem(userId, productId, variantId) {
        const params = [String(userId), String(productId)];
        let sql = 'SELECT 1 FROM cart_items WHERE user_id = $1 AND product_id = $2';
        if (variantId) {
            params.push(String(variantId));
            sql += ' AND variant_id = $3';
        }
        const { rows } = await query(`${sql} LIMIT 1`, params);
        return rows.length > 0;
    }
}

module.exports = new CartRepository();
