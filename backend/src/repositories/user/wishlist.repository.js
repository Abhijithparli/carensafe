const { query } = require('../../db');
const { paginated, offsetOf } = require('../../db/helpers');
const productRepository = require('./product.repository');

const toItem = (row) =>
    row
        ? {
            _id: row.id,
            user: row.user_id,
            product: row.product_id,
            variant: row.variant_id,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        }
        : null;

class WishlistRepository {
    // Saving the same variant twice fails with a unique violation (wishlist_items_user_product_variant_key)
    async create({ user, product, variant }) {
        const { rows } = await query(
            'INSERT INTO wishlist_items (user_id, product_id, variant_id) VALUES ($1, $2, $3) RETURNING *',
            [String(user), String(product), String(variant)]
        );
        return toItem(rows[0]);
    }

    // One saved item of this user (by its id); another user's item simply isn't found
    async findOwn(userId, itemId) {
        const { rows } = await query('SELECT * FROM wishlist_items WHERE id = $1 AND user_id = $2', [String(itemId), String(userId)]);
        return toItem(rows[0]);
    }

    async findOwnByVariant(userId, productId, variantId) {
        const { rows } = await query(
            'SELECT * FROM wishlist_items WHERE user_id = $1 AND product_id = $2 AND variant_id = $3',
            [String(userId), String(productId), String(variantId)]
        );
        return toItem(rows[0]);
    }

    // Newest first; each item's `product` is the product with its variants (`{ _id }` if it no longer exists)
    async findByUserPaginated(userId, page = 1, limit = 12) {
        const [list, count] = await Promise.all([
            query(
                'SELECT * FROM wishlist_items WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT $2 OFFSET $3',
                [String(userId), limit, offsetOf(page, limit)]
            ),
            query('SELECT count(*) AS total FROM wishlist_items WHERE user_id = $1', [String(userId)])
        ]);
        const items = list.rows.map(toItem);
        const ids = [...new Set(items.map((item) => item.product))];
        const products = await Promise.all(ids.map((id) => productRepository.findById(id)));
        const byId = new Map(ids.map((id, index) => [id, products[index] || { _id: id }]));
        const data = items.map((item) => ({ ...item, product: byId.get(item.product) }));
        return paginated(data, count.rows[0].total, page, limit);
    }

    // [{ _id, product, variant }] for the heart states and the header count
    async findKeysByUser(userId) {
        const { rows } = await query('SELECT id, product_id, variant_id FROM wishlist_items WHERE user_id = $1', [String(userId)]);
        return rows.map((row) => ({ _id: row.id, product: row.product_id, variant: row.variant_id }));
    }

    // Number of rows deleted (0 when it isn't this user's item)
    async deleteOwn(userId, itemId) {
        const { rowCount } = await query('DELETE FROM wishlist_items WHERE id = $1 AND user_id = $2', [String(itemId), String(userId)]);
        return rowCount;
    }

    async countByUser(userId) {
        const { rows } = await query('SELECT count(*) AS total FROM wishlist_items WHERE user_id = $1', [String(userId)]);
        return rows[0].total;
    }
}

module.exports = new WishlistRepository();
