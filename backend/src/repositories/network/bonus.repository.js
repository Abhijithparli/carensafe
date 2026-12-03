const { query } = require('../../db');
const { compact, containsPattern, paginated, offsetOf } = require('../../db/helpers');

// Level bonus: per-product role amounts, the bonus ledger and payouts (see migrations/005_level_bonus.sql)

const toEntry = (row) =>
    compact({
        _id: row.id,
        orderId: row.order_id,
        orderNumber: row.order_number,
        orderItemId: row.order_item_id,
        productId: row.product_id,
        productName: row.product_name,
        quantity: row.quantity,
        buyer: row.buyer_id ? compact({ userId: row.buyer_id, firstName: row.buyer_first_name, lastName: row.buyer_last_name }) : null,
        earnerId: row.earner_id,
        role: row.role_id || row.role_name ? compact({ _id: row.role_id, name: row.role_name, color: row.role_color }) : null,
        ownPaise: row.own_paise,
        compressedPaise: row.compressed_paise,
        amountPaise: row.amount_paise,
        breakdown: row.breakdown,
        status: row.status,
        payoutId: row.payout_id,
        createdAt: row.created_at,
        paidAt: row.paid_at
    });

const ENTRY_SELECT = `
    SELECT b.*, o.order_number, bu.first_name AS buyer_first_name, bu.last_name AS buyer_last_name, r.color AS role_color
    FROM level_bonuses b
    JOIN orders o ON o.id = b.order_id
    LEFT JOIN users bu ON bu.id = b.buyer_id
    LEFT JOIN network_roles r ON r.id = b.role_id`;

class BonusRepository {
    // ── Rules ─────────────────────────────────────────────────────────────────────────────────────────────

    // { roles: [{ _id, name, rank, color }], products: [{ _id, name, isActive, amounts: { roleId: paise } }] }
    async findRulesMatrix() {
        const [roles, products, rules] = await Promise.all([
            query('SELECT id, name, rank, color FROM network_roles ORDER BY rank, lower(name)'),
            query('SELECT id, name, is_active FROM products ORDER BY is_active DESC, lower(name)'),
            query('SELECT product_id, role_id, amount_paise FROM product_bonus_rules')
        ]);
        const byProduct = new Map();
        rules.rows.forEach((row) => {
            if (!byProduct.has(row.product_id)) byProduct.set(row.product_id, {});
            byProduct.get(row.product_id)[row.role_id] = row.amount_paise;
        });
        return {
            roles: roles.rows.map((row) => ({ _id: row.id, name: row.name, rank: row.rank, color: row.color })),
            products: products.rows.map((row) => ({ _id: row.id, name: row.name, isActive: row.is_active, amounts: byProduct.get(row.id) || {} }))
        };
    }

    // Replaces a product's amounts with exactly `amounts` ([{ roleId, amountPaise > 0 }])
    async replaceProductRules(productId, amounts, session) {
        await query('DELETE FROM product_bonus_rules WHERE product_id = $1', [String(productId)], session);
        if (amounts.length === 0) return;
        await query(
            `INSERT INTO product_bonus_rules (product_id, role_id, amount_paise)
             SELECT $1, x.role_id, x.amount_paise
             FROM jsonb_to_recordset($2::jsonb) AS x(role_id text, amount_paise bigint)`,
            [String(productId), JSON.stringify(amounts.map((a) => ({ role_id: String(a.roleId), amount_paise: a.amountPaise })))],
            session
        );
    }

    // Map productId → Map roleId → paise per unit, for the given products
    async findRulesForProducts(productIds, session) {
        const result = new Map();
        if (productIds.length === 0) return result;
        const { rows } = await query(
            'SELECT product_id, role_id, amount_paise FROM product_bonus_rules WHERE product_id = ANY($1::text[])',
            [productIds.map(String)],
            session
        );
        rows.forEach((row) => {
            if (!result.has(row.product_id)) result.set(row.product_id, new Map());
            result.get(row.product_id).set(row.role_id, row.amount_paise);
        });
        return result;
    }

    async findRoles(session) {
        const { rows } = await query('SELECT id, name, rank FROM network_roles', [], session);
        return rows.map((row) => ({ _id: row.id, name: row.name, rank: row.rank }));
    }

    // The buyer's rank and upline (nested set: lft < me.lft AND rgt > me.rgt), or null if not in the network
    async findBuyerContext(userId, session) {
        const { rows } = await query(
            `SELECT m.lft, m.rgt, r.rank FROM network_members m JOIN network_roles r ON r.id = m.role_id WHERE m.user_id = $1`,
            [String(userId)],
            session
        );
        if (!rows[0]) return null;
        const upline = await query(
            `SELECT m.user_id, m.role_id, u.is_blocked
             FROM network_members m JOIN users u ON u.id = m.user_id
             WHERE m.lft < $1 AND m.rgt > $2`,
            [rows[0].lft, rows[0].rgt],
            session
        );
        return {
            rank: rows[0].rank,
            upline: upline.rows.map((row) => ({ userId: row.user_id, roleId: row.role_id, isBlocked: row.is_blocked }))
        };
    }

    // ── Ledger ────────────────────────────────────────────────────────────────────────────────────────────

    // Inserts a bonus row once per idempotency key; returns its id, or null when it already existed
    async insertBonus(row, session) {
        const { rows } = await query(
            `INSERT INTO level_bonuses (
                order_id, order_item_id, product_id, product_name, quantity, buyer_id, earner_id, role_id, role_name,
                own_paise, compressed_paise, amount_paise, breakdown, status, idempotency_key
             ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
             ON CONFLICT (idempotency_key) DO NOTHING
             RETURNING id`,
            [
                String(row.orderId),
                String(row.orderItemId),
                String(row.productId),
                row.productName,
                row.quantity,
                String(row.buyerId),
                row.earnerId ? String(row.earnerId) : null,
                row.roleId ? String(row.roleId) : null,
                row.roleName || null,
                row.ownPaise,
                row.compressedPaise,
                row.amountPaise,
                JSON.stringify(row.breakdown || []),
                row.status,
                row.idempotencyKey
            ],
            session
        );
        return rows[0]?.id || null;
    }

    async setWalletTransaction(bonusId, walletTransactionId, session) {
        await query('UPDATE level_bonuses SET wallet_transaction_id = $2 WHERE id = $1', [bonusId, String(walletTransactionId)], session);
    }

    // A member's unpaid bonuses, locked for a payout (the caller's transaction)
    async lockUnpaid(userId, session) {
        const { rows } = await query(
            `SELECT id, amount_paise FROM level_bonuses WHERE earner_id = $1 AND status = 'credited' ORDER BY created_at FOR UPDATE`,
            [String(userId)],
            session
        );
        return rows.map((row) => ({ _id: row.id, amountPaise: row.amount_paise }));
    }

    async createPayout({ userId, amountPaise, bonusCount, note, createdBy }, session) {
        const { rows } = await query(
            `INSERT INTO bonus_payouts (user_id, amount_paise, bonus_count, note, created_by) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [String(userId), amountPaise, bonusCount, note || null, createdBy ? String(createdBy) : null],
            session
        );
        return rows[0];
    }

    async finishPayout(payoutId, walletTransactionId, bonusIds, session) {
        await query('UPDATE bonus_payouts SET wallet_transaction_id = $2 WHERE id = $1', [payoutId, String(walletTransactionId)], session);
        await query(
            `UPDATE level_bonuses SET status = 'paid', payout_id = $1, paid_at = now() WHERE id = ANY($2::text[]) AND status = 'credited'`,
            [payoutId, bonusIds],
            session
        );
    }

    // ── Reports ───────────────────────────────────────────────────────────────────────────────────────────

    // { unpaidPaise, paidPaise, unallocatedPaise, earners }
    async summary() {
        const { rows } = await query(
            `SELECT
                COALESCE(sum(amount_paise) FILTER (WHERE status = 'credited'), 0) AS unpaid,
                COALESCE(sum(amount_paise) FILTER (WHERE status = 'paid'), 0) AS paid,
                COALESCE(sum(amount_paise) FILTER (WHERE status = 'unallocated'), 0) AS unallocated,
                count(DISTINCT earner_id) AS earners
             FROM level_bonuses`
        );
        const row = rows[0];
        return { unpaidPaise: row.unpaid, paidPaise: row.paid, unallocatedPaise: row.unallocated, earners: row.earners };
    }

    // { unpaidPaise, paidPaise, count } of one member
    async totalsForUser(userId) {
        const { rows } = await query(
            `SELECT COALESCE(sum(amount_paise) FILTER (WHERE status = 'credited'), 0) AS unpaid,
                    COALESCE(sum(amount_paise) FILTER (WHERE status = 'paid'), 0) AS paid,
                    count(*) AS count
             FROM level_bonuses WHERE earner_id = $1`,
            [String(userId)]
        );
        return { unpaidPaise: rows[0].unpaid, paidPaise: rows[0].paid, count: rows[0].count };
    }

    // Members who earned bonuses, most owed first. filters: { search, onlyUnpaid }
    async findEarnersPaginated({ search = '', onlyUnpaid = false } = {}, page = 1, limit = 20) {
        const params = [];
        const where = ['b.earner_id IS NOT NULL'];
        const text = String(search).trim();
        if (text) {
            params.push(containsPattern(text));
            where.push(`(u.first_name ILIKE $1 OR u.last_name ILIKE $1 OR u.email ILIKE $1 OR (u.first_name || ' ' || COALESCE(u.last_name, '')) ILIKE $1)`);
        }
        const having = onlyUnpaid ? `HAVING sum(b.amount_paise) FILTER (WHERE b.status = 'credited') > 0` : '';
        const base = `
            FROM level_bonuses b JOIN users u ON u.id = b.earner_id
            LEFT JOIN network_members m ON m.user_id = u.id
            LEFT JOIN network_roles r ON r.id = m.role_id
            WHERE ${where.join(' AND ')}
            GROUP BY u.id, u.first_name, u.last_name, u.email, u.avatar_url, r.id, r.name, r.color
            ${having}`;
        const [list, count] = await Promise.all([
            query(
                `SELECT u.id, u.first_name, u.last_name, u.email, u.avatar_url, r.id AS role_id, r.name AS role_name, r.color AS role_color,
                        COALESCE(sum(b.amount_paise) FILTER (WHERE b.status = 'credited'), 0) AS unpaid,
                        COALESCE(sum(b.amount_paise) FILTER (WHERE b.status = 'paid'), 0) AS paid,
                        count(*) FILTER (WHERE b.status = 'credited') AS unpaid_count,
                        max(b.created_at) AS last_bonus_at
                 ${base}
                 ORDER BY unpaid DESC, last_bonus_at DESC
                 LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
                [...params, limit, offsetOf(page, limit)]
            ),
            query(`SELECT count(*) AS total FROM (SELECT u.id ${base}) earners`, params)
        ]);
        const data = list.rows.map((row) =>
            compact({
                userId: row.id,
                firstName: row.first_name,
                lastName: row.last_name,
                email: row.email,
                avatarUrl: row.avatar_url,
                role: row.role_id ? { _id: row.role_id, name: row.role_name, color: row.role_color } : null,
                unpaidPaise: row.unpaid,
                paidPaise: row.paid,
                unpaidCount: row.unpaid_count,
                lastBonusAt: row.last_bonus_at
            })
        );
        return paginated(data, count.rows[0].total, page, limit);
    }

    // Ledger rows, newest first. filters: { earnerId, status ('credited' | 'paid' | 'unallocated') }
    async findEntriesPaginated({ earnerId, status } = {}, page = 1, limit = 20) {
        const params = [];
        const where = ['TRUE'];
        if (earnerId) {
            params.push(String(earnerId));
            where.push(`b.earner_id = $${params.length}`);
        }
        if (status) {
            params.push(status);
            where.push(`b.status = $${params.length}`);
        }
        const [list, count] = await Promise.all([
            query(
                `${ENTRY_SELECT} WHERE ${where.join(' AND ')} ORDER BY b.created_at DESC, b.id DESC
                 LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
                [...params, limit, offsetOf(page, limit)]
            ),
            query(`SELECT count(*) AS total FROM level_bonuses b WHERE ${where.join(' AND ')}`, params)
        ]);
        return paginated(list.rows.map(toEntry), count.rows[0].total, page, limit);
    }

    // A member's payouts, newest first
    async findPayoutsForUser(userId, limit = 20) {
        const { rows } = await query(
            `SELECT p.*, a.first_name AS admin_first_name FROM bonus_payouts p LEFT JOIN users a ON a.id = p.created_by
             WHERE p.user_id = $1 ORDER BY p.created_at DESC LIMIT $2`,
            [String(userId), limit]
        );
        return rows.map((row) =>
            compact({ _id: row.id, amountPaise: row.amount_paise, bonusCount: row.bonus_count, note: row.note, paidBy: row.admin_first_name, createdAt: row.created_at })
        );
    }
}

module.exports = new BonusRepository();
