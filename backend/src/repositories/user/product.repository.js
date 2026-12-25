const { query, withTransaction } = require('../../db');
const { compact, containsPattern, paginated, offsetOf, newObjectId } = require('../../db/helpers');

// Storefront sort keys → ORDER BY (case-insensitive names; ties broken by product id, then variant id)
const SORTS = {
    newest: 'p.created_at DESC, p.id ASC',
    name_asc: 'lower(p.name) ASC, p.id ASC',
    name_desc: 'lower(p.name) DESC, p.id ASC',
    price_asc: 'min_price ASC, p.id ASC',
    price_desc: 'max_price DESC, p.id ASC'
};

const toImage = (image) => ({ _id: image._id || newObjectId(), url: image.url, publicId: image.publicId });

const toVariant = (row) => ({
    _id: row.id,
    name: row.name,
    size: row.size,
    price: row.price,
    stock: row.stock,
    images: row.images || [],
    isActive: row.is_active,
    // One choice per group of the product's `options`; [] on simple products (migration 013)
    optionValues: row.option_values || [],
    ...compact({ contents: row.contents, pieces: row.pieces, mrp: row.mrp, sku: row.sku, note: row.note })
});

const insertVariant = (productId, position, variant, session) =>
    query(
        `INSERT INTO product_variants (product_id, position, name, size, price, stock, images, is_active,
                                       option_values, contents, pieces, mrp, sku, note)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
            productId,
            position,
            variant.name.trim(),
            variant.size.trim(),
            variant.price,
            variant.stock || 0,
            JSON.stringify((variant.images || []).map(toImage)),
            variant.isActive !== false,
            variant.optionValues || [],
            variant.contents || null,
            variant.pieces || null,
            variant.mrp ?? null,
            variant.sku || null,
            variant.note || null
        ],
        session
    );

const toProduct = (row, variants = []) => ({
    _id: row.id,
    name: row.name,
    description: row.description,
    isActive: row.is_active,
    // [{ name, values }] when sold in option combinations, [] for simple products
    options: row.options || [],
    // Off: this product never makes an order pay the shipping fee (migration 008)
    chargesShipping: row.charges_shipping !== false,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    variants
});

// Products with their variants (in their saved order), keeping the order of `productRows`
const withVariants = async (productRows, session) => {
    if (productRows.length === 0) return [];
    const { rows } = await query(
        'SELECT * FROM product_variants WHERE product_id = ANY($1::text[]) ORDER BY product_id, position',
        [productRows.map((row) => row.id)],
        session
    );
    const byProduct = new Map();
    rows.forEach((row) => {
        if (!byProduct.has(row.product_id)) byProduct.set(row.product_id, []);
        byProduct.get(row.product_id).push(toVariant(row));
    });
    return productRows.map((row) => toProduct(row, byProduct.get(row.id) || []));
};

class ProductRepository {
    // { name, description, options?: [{ name, values }], variants: [{ name, size, price, stock, images: [{ url, publicId }],
    //   optionValues?, contents?, pieces?, mrp?, sku?, note? }] }
    create({ name, description, options = [], variants = [] }) {
        return withTransaction(async (session) => {
            const { rows } = await query(
                'INSERT INTO products (name, description, options) VALUES ($1, $2, $3) RETURNING *',
                [name.trim(), description.trim(), JSON.stringify(options)],
                session
            );
            const product = rows[0];
            for (const [position, variant] of variants.entries()) {
                await insertVariant(product.id, position, variant, session);
            }
            const [created] = await withVariants([product], session);
            return created;
        });
    }

    // Adds one combination at the end; `buildVariant(product)` returns { options, variant } from the locked product, so two
    // admins adding choices at once can't overwrite each other. null if the product doesn't exist.
    addVariant(productId, buildVariant) {
        return withTransaction(async (session) => {
            const { rows } = await query('SELECT * FROM products WHERE id = $1 FOR UPDATE', [String(productId)], session);
            const [product] = await withVariants(rows, session);
            if (!product) return null;
            const { options, variant } = buildVariant(product);
            await query('UPDATE products SET options = $2 WHERE id = $1', [product._id, JSON.stringify(options)], session);
            const { rows: last } = await query(
                'SELECT COALESCE(max(position), -1) AS position FROM product_variants WHERE product_id = $1',
                [product._id],
                session
            );
            await insertVariant(product._id, last[0].position + 1, variant, session);
            return this.findById(product._id, session);
        });
    }

    async findById(productId, session) {
        const { rows } = await query('SELECT * FROM products WHERE id = $1', [String(productId)], session);
        const [product] = await withVariants(rows, session);
        return product || null;
    }

    // Admin list, newest first; search: product name, any variant name or SKU (literal text)
    async findAll({ search = '' } = {}, page = 1, limit = 10) {
        const params = [];
        let where = 'TRUE';
        const text = String(search).trim();
        if (text) {
            params.push(containsPattern(text));
            where = `(p.name ILIKE $1 OR EXISTS (SELECT 1 FROM product_variants sv WHERE sv.product_id = p.id AND (sv.name ILIKE $1 OR sv.sku ILIKE $1)))`;
        }
        const [list, count] = await Promise.all([
            query(
                `SELECT p.* FROM products p WHERE ${where} ORDER BY p.created_at DESC, p.id DESC
                 LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
                [...params, limit, offsetOf(page, limit)]
            ),
            query(`SELECT count(*) AS total FROM products p WHERE ${where}`, params)
        ]);
        return paginated(await withVariants(list.rows), count.rows[0].total, page, limit);
    }

    /**
     * One card per active variant of an active product, so every size / pack is listed on its own with its own price,
     * stock and images. A product sold in option combinations is ONE card instead: its first matching in-stock combination,
     * with the price range and sizes of all matching ones. Variant-level filters (sizes, price, stock) must all hold for the same variant.
     * filters: { combo: true | false | undefined, razor: true | false | undefined, search, sizes: ['XL'], minPrice, maxPrice, inStock, excludeProductId }
     * sort: a key of SORTS
     */
    async findActiveProductsPaginated({ filters = {}, sort = 'newest', page = 1, limit = 12 } = {}) {
        const params = [];
        const add = (value) => {
            params.push(value);
            return `$${params.length}`;
        };
        const where = ['p.is_active', 'v.is_active'];

        if (filters.combo === true) where.push(`p.name ILIKE '%combo%'`);
        if (filters.combo === false) where.push(`p.name NOT ILIKE '%combo%'`);
        if (filters.razor === true) where.push(`(p.name ILIKE '%razor%' AND p.name NOT ILIKE '%combo%')`);
        if (filters.razor === false) where.push(`(p.name NOT ILIKE '%razor%' OR p.name ILIKE '%combo%')`);
        if (filters.excludeProductId) where.push(`p.id <> ${add(String(filters.excludeProductId))}`);
        if (filters.search) {
            const pattern = add(containsPattern(filters.search));
            where.push(`(p.name ILIKE ${pattern} OR p.description ILIKE ${pattern}
                OR EXISTS (SELECT 1 FROM product_variants sv WHERE sv.product_id = p.id AND sv.name ILIKE ${pattern}))`);
        }
        // Combo sizes look like "XL/XXL": each part counts as a size
        if (filters.sizes?.length > 0) {
            where.push(`EXISTS (SELECT 1 FROM unnest(string_to_array(v.size, '/')) AS part
                WHERE upper(btrim(part)) = ANY(${add(filters.sizes)}::text[]))`);
        }
        if (filters.minPrice !== undefined) where.push(`v.price >= ${add(filters.minPrice)}`);
        if (filters.maxPrice !== undefined) where.push(`v.price <= ${add(filters.maxPrice)}`);
        if (filters.inStock) where.push('v.stock > 0');

        // `card`: rows sharing it collapse into one (a simple product's variants each have their own)
        const matching = `SELECT v.*, count(*) OVER card AS card_variants, min(v.price) OVER card AS min_price,
                max(v.price) OVER card AS max_price, bool_or(v.stock > 0) OVER card AS any_stock,
                string_agg(v.size, '/') OVER card AS card_sizes,
                row_number() OVER (PARTITION BY p.id, CASE WHEN p.options = '[]'::jsonb THEN v.id END
                                   ORDER BY (v.stock > 0) DESC, v.position, v.id) AS card_rank
            FROM products p JOIN product_variants v ON v.product_id = p.id WHERE ${where.join(' AND ')}
            WINDOW card AS (PARTITION BY p.id, CASE WHEN p.options = '[]'::jsonb THEN v.id END)`;
        const from = `FROM (${matching}) v JOIN products p ON p.id = v.product_id WHERE v.card_rank = 1`;
        const orderBy = `${SORTS[sort] || SORTS.newest}, v.id ASC`;
        const [list, count] = await Promise.all([
            query(
                `SELECT p.id, p.name, p.created_at, p.options, v.id AS variant_id, v.name AS variant_name, v.size, v.price, v.mrp,
                        v.stock, v.images, v.min_price, v.max_price, v.any_stock, v.card_sizes, v.card_variants
                 ${from} ORDER BY ${orderBy} LIMIT ${add(limit)} OFFSET ${add(offsetOf(page, limit))}`,
                params
            ),
            query(`SELECT count(*) AS total ${from}`, params.slice(0, params.length - 2))
        ]);

        const data = list.rows.map((row) => ({
            _id: row.id,
            name: row.name,
            createdAt: row.created_at,
            minPrice: row.min_price,
            maxPrice: row.max_price,
            sizes: row.options.length > 0 ? row.card_sizes.split('/') : [row.size],
            inStock: row.any_stock,
            // Set on combination products only: the card links to the page where the options are chosen
            ...(row.options.length > 0 && { optionCount: Number(row.card_variants) }),
            defaultVariant: {
                _id: row.variant_id,
                name: row.variant_name,
                size: row.size,
                price: row.price,
                ...(row.mrp !== null && { mrp: row.mrp }),
                stock: row.stock,
                images: (row.images || []).slice(0, 2).map((image) => image.url)
            }
        }));
        return paginated(data, count.rows[0].total, page, limit);
    }

    // Active products with their variants (shop filter options)
    async findActiveForFilters() {
        const { rows } = await query('SELECT * FROM products WHERE is_active ORDER BY created_at DESC, id ASC');
        return withVariants(rows);
    }

    // Newest active products with their variants (cart recommendations)
    async findActiveNewest(limit) {
        const { rows } = await query('SELECT * FROM products WHERE is_active ORDER BY created_at DESC, id ASC LIMIT $1', [limit]);
        return withVariants(rows);
    }

    async findActiveById(productId) {
        const { rows } = await query('SELECT * FROM products WHERE id = $1 AND is_active', [String(productId)]);
        const [product] = await withVariants(rows);
        return product || null;
    }

    async updateChargesShipping(productId, chargesShipping) {
        const { rows } = await query('UPDATE products SET charges_shipping = $2 WHERE id = $1 RETURNING *', [String(productId), Boolean(chargesShipping)]);
        const [product] = await withVariants(rows);
        return product || null;
    }

    async updateStatus(productId, isActive) {
        const { rows } = await query('UPDATE products SET is_active = $2 WHERE id = $1 RETURNING *', [String(productId), Boolean(isActive)]);
        const [product] = await withVariants(rows);
        return product || null;
    }

    // variantData: any of { name, size, price, stock, isActive, images, contents, pieces, mrp, sku, note } (null clears the
    // optional ones). Returns the product, or null if not found.
    async updateVariant(productId, variantId, variantData) {
        const columns = {
            name: 'name', size: 'size', price: 'price', stock: 'stock', isActive: 'is_active', images: 'images',
            contents: 'contents', pieces: 'pieces', mrp: 'mrp', sku: 'sku', note: 'note'
        };
        const params = [String(productId), String(variantId)];
        const assignments = [];
        for (const [field, column] of Object.entries(columns)) {
            if (variantData[field] === undefined) continue;
            const value = field === 'images' ? JSON.stringify(variantData.images.map(toImage)) : variantData[field];
            params.push(value);
            assignments.push(`${column} = $${params.length}`);
        }
        if (assignments.length > 0) {
            const { rowCount } = await query(
                `UPDATE product_variants SET ${assignments.join(', ')} WHERE product_id = $1 AND id = $2`,
                params
            );
            if (rowCount === 0) return null;
            // The product's updated_at reflects variant changes too
            await query('UPDATE products SET updated_at = now() WHERE id = $1', [String(productId)]);
        }
        return this.findById(productId);
    }

    // Current stock of one variant (null if the product / variant is gone), inside a transaction when given
    async findVariantStock(productId, variantId, session) {
        const { rows } = await query(
            'SELECT stock FROM product_variants WHERE product_id = $1 AND id = $2',
            [String(productId), String(variantId)],
            session
        );
        return rows[0] ? rows[0].stock : null;
    }

    // Takes `quantity` from a variant only while it has at least that much (modifiedCount 0 = not enough stock)
    async decrementVariantStock(productId, variantId, quantity, session) {
        const { rowCount } = await query(
            'UPDATE product_variants SET stock = stock - $3 WHERE product_id = $1 AND id = $2 AND stock >= $3',
            [String(productId), String(variantId), quantity],
            session
        );
        return { modifiedCount: rowCount };
    }

    // Puts stock back (cancellations, returns); a deleted product / variant matches nothing
    async incrementVariantStock(productId, variantId, quantity, session) {
        const { rowCount } = await query(
            'UPDATE product_variants SET stock = stock + $3 WHERE product_id = $1 AND id = $2',
            [String(productId), String(variantId), quantity],
            session
        );
        return { modifiedCount: rowCount };
    }

    // Active variants of active products at or below `threshold` units, lowest stock first (admin dashboard)
    async findLowStockVariants(threshold, limit = 6) {
        const { rows } = await query(
            `SELECT p.id, p.name, v.id AS variant_id, v.name AS variant_name, v.size, v.stock, v.images -> 0 ->> 'url' AS image
             FROM products p JOIN product_variants v ON v.product_id = p.id
             WHERE p.is_active AND v.is_active AND v.stock <= $1
             ORDER BY v.stock ASC, lower(p.name) ASC, v.id ASC
             LIMIT $2`,
            [threshold, limit]
        );
        return rows.map((row) => ({
            _id: row.id,
            name: row.name,
            variantId: row.variant_id,
            variantName: row.variant_name,
            size: row.size,
            stock: row.stock,
            image: row.image
        }));
    }
}

module.exports = new ProductRepository();
