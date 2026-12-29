const { query } = require('../../db');
const { compact, containsPattern, paginated, offsetOf } = require('../../db/helpers');

// Level bonus: per-product role amounts, the bonus ledger and payouts (see migrations/005_level_bonus.sql) and manual
// adjustments (kind 'adjustment', signed amount, no product or buyer; see migrations/016_bonus_adjustments.sql)

const toEntry = (row) =>
    compact({
        _id: row.id,
        kind: row.kind,
        note: row.note,
        createdBy: row.created_by_first_name,
        orderId: row.order_id,
        orderNumber: row.order_number,
        orderItemId: row.order_item_id,
        productId: row.product_id,
        productName: row.product_name,
        quantity: row.quantity,
        buyer: row.buyer_id ? compact({ userId: row.buyer_id, firstName: row.buyer_first_name, lastName: row.buyer_last_name }) : null,
        earnerId: row.earner_id,
        earner: row.earner_first_name ? compact({ firstName: row.earner_first_name, lastName: row.earner_last_name }) : null,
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
    SELECT b.*, o.order_number, bu.first_name AS buyer_first_name, bu.last_name AS buyer_last_name, r.color AS role_color,
           eu.first_name AS earner_first_name, eu.last_name AS earner_last_name, ad.first_name AS created_by_first_name
    FROM level_bonuses b
    LEFT JOIN orders o ON o.id = b.order_id
    LEFT JOIN users bu ON bu.id = b.buyer_id
    LEFT JOIN users eu ON eu.id = b.earner_id
    LEFT JOIN users ad ON ad.id = b.created_by
    LEFT JOIN network_roles r ON r.id = b.role_id`;

// Which timestamp a date range applies to: when the bonus was earned, or when it was paid out
const DATE_COLUMNS = { earned: 'b.created_at', paid: 'b.paid_at' };

/**
 * WHERE clause over earned bonus rows (level_bonuses b, earner users u, earner's network place m), shared by the earners
 * list, the ledger and the exports. filters:
 *   search                      earner name / email / phone
 *   roleId                      the earner's CURRENT network role
 *   accountStatus               'active' | 'blocked' (the earner's login)
 *   downlineOf, levels, withAnchor  earners in that member's downline (levels: at most N below), the member included
 *                               when withAnchor
 *   from, to, dateField         India-time days (inclusive) on the earned ('earned', default) or paid-out date
 *   bonusStatus                 'credited' | 'paid'
 * Returns { joins, where } (joins: the anchor subquery when filtering by downline).
 */
const buildEarnerFilters = (filters, params) => {
    const add = (value) => {
        params.push(value);
        return `$${params.length}`;
    };
    const where = ['b.earner_id IS NOT NULL'];
    let joins = '';
    const text = String(filters.search || '').trim();
    if (text) {
        const pattern = add(containsPattern(text));
        where.push(`(u.first_name ILIKE ${pattern} OR u.last_name ILIKE ${pattern} OR u.email ILIKE ${pattern}
            OR u.phone ILIKE ${pattern} OR (u.first_name || ' ' || COALESCE(u.last_name, '')) ILIKE ${pattern})`);
    }
    if (filters.roleId) where.push(`m.role_id = ${add(String(filters.roleId))}`);
    if (filters.accountStatus === 'active') where.push('NOT u.is_blocked');
    if (filters.accountStatus === 'blocked') where.push('u.is_blocked');
    if (filters.downlineOf) {
        joins = `CROSS JOIN (SELECT lft, rgt, depth FROM network_members WHERE user_id = ${add(String(filters.downlineOf))}) anchor`;
        where.push(filters.withAnchor ? 'm.lft >= anchor.lft AND m.lft < anchor.rgt' : 'm.lft > anchor.lft AND m.lft < anchor.rgt');
        if (filters.levels) where.push(`m.depth <= anchor.depth + ${add(Number(filters.levels))}`);
    }
    const column = DATE_COLUMNS[filters.dateField] || DATE_COLUMNS.earned;
    if (filters.from) where.push(`${column} >= (${add(filters.from)}::date)::timestamp AT TIME ZONE 'Asia/Kolkata'`);
    if (filters.to) where.push(`${column} < (${add(filters.to)}::date + 1)::timestamp AT TIME ZONE 'Asia/Kolkata'`);
    if (filters.bonusStatus) where.push(`b.status = ${add(filters.bonusStatus)}`);
    return { joins, where: where.join(' AND ') };
};

const EARNER_FROM = `
    FROM level_bonuses b
    JOIN users u ON u.id = b.earner_id
    LEFT JOIN network_members m ON m.user_id = b.earner_id`;

// Earner sort keys (whitelisted; the SQL is never built from the request)
const EARNER_SORTS = {
    unpaid: 'g.unpaid DESC, g.last_bonus_at DESC, g.earner_id',
    earned: 'g.earned DESC, g.last_bonus_at DESC, g.earner_id',
    recent: 'g.last_bonus_at DESC, g.earner_id',
    name: 'lower(u.first_name), lower(u.last_name), g.earner_id'
};

/**
 * Earners with their bonuses inside the filters, grouped per member. "grouped" is a CTE; the caller selects from it.
 * owed / owed_count are the member's WHOLE unpaid amount (what "Mark as paid" settles), whatever the filters.
 */
const earnersCte = (filters, params) => {
    const { joins, where } = buildEarnerFilters(filters, params);
    const having = filters.onlyUnpaid ? `HAVING sum(b.amount_paise) FILTER (WHERE b.status = 'credited') > 0` : '';
    return `
        WITH grouped AS (
            SELECT b.earner_id,
                   COALESCE(sum(b.amount_paise), 0) AS earned,
                   COALESCE(sum(b.amount_paise) FILTER (WHERE b.status = 'credited'), 0) AS unpaid,
                   COALESCE(sum(b.amount_paise) FILTER (WHERE b.status = 'paid'), 0) AS paid,
                   count(*) AS bonus_count,
                   count(*) FILTER (WHERE b.status = 'credited') AS unpaid_count,
                   max(b.created_at) AS last_bonus_at
            ${EARNER_FROM} ${joins}
            WHERE ${where}
            GROUP BY b.earner_id
            ${having}
        )`;
};

const EARNER_COLUMNS = `
    g.*, u.first_name, u.last_name, u.email, u.phone, u.avatar_url, u.is_blocked,
    r.id AS role_id, r.name AS role_name, r.color AS role_color,
    su.first_name AS sponsor_first_name, su.last_name AS sponsor_last_name,
    ow.owed, ow.owed_count`;
const EARNER_JOINS = `
    JOIN users u ON u.id = g.earner_id
    LEFT JOIN network_members m ON m.user_id = g.earner_id
    LEFT JOIN network_roles r ON r.id = m.role_id
    LEFT JOIN users su ON su.id = m.parent_user_id
    LEFT JOIN LATERAL (
        SELECT COALESCE(sum(o.amount_paise), 0) AS owed, count(*) AS owed_count
        FROM level_bonuses o WHERE o.earner_id = g.earner_id AND o.status = 'credited'
    ) ow ON TRUE`;

const toEarner = (row) =>
    compact({
        userId: row.earner_id,
        firstName: row.first_name,
        lastName: row.last_name,
        email: row.email,
        phone: row.phone,
        avatarUrl: row.avatar_url,
        isBlocked: row.is_blocked,
        role: row.role_id ? { _id: row.role_id, name: row.role_name, color: row.role_color } : null,
        sponsor: row.sponsor_first_name ? compact({ firstName: row.sponsor_first_name, lastName: row.sponsor_last_name }) : null,
        earnedPaise: row.earned,
        unpaidPaise: row.unpaid,
        paidPaise: row.paid,
        bonusCount: row.bonus_count,
        unpaidCount: row.unpaid_count,
        owedPaise: row.owed,
        owedCount: row.owed_count,
        lastBonusAt: row.last_bonus_at
    });

const totalsQuery = (cte) => `${cte}
    SELECT count(*) AS members, COALESCE(sum(earned), 0) AS earned, COALESCE(sum(unpaid), 0) AS unpaid,
           COALESCE(sum(paid), 0) AS paid, COALESCE(sum(bonus_count), 0) AS bonuses
    FROM grouped`;
const toTotals = (row) => ({ members: row.members, earnedPaise: row.earned, unpaidPaise: row.unpaid, paidPaise: row.paid, bonusCount: row.bonuses });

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
            `SELECT m.lft, m.rgt, m.role_id, r.rank, u.is_blocked
             FROM network_members m JOIN network_roles r ON r.id = m.role_id JOIN users u ON u.id = m.user_id
             WHERE m.user_id = $1`,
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
            // The buyer earns their own role's amount too (utils/levelBonus.js)
            self: { userId: String(userId), roleId: rows[0].role_id, isBlocked: rows[0].is_blocked },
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

    // Inserts a manual adjustment (signed amountPaise) once per idempotency key; returns its id, or null when it already existed
    async insertAdjustment({ userId, amountPaise, note, orderId, createdBy, idempotencyKey }, session) {
        const { rows } = await query(
            `INSERT INTO level_bonuses (kind, earner_id, order_id, own_paise, amount_paise, note, created_by, status, idempotency_key)
             VALUES ('adjustment', $1, $2, $3, $3, $4, $5, 'credited', $6)
             ON CONFLICT (idempotency_key) DO NOTHING
             RETURNING id`,
            [String(userId), orderId ? String(orderId) : null, amountPaise, note, createdBy ? String(createdBy) : null, idempotencyKey],
            session
        );
        return rows[0]?.id || null;
    }

    // Locks an order for the caller's transaction; false when it doesn't exist
    async lockOrder(orderId, session) {
        const { rows } = await query('SELECT id FROM orders WHERE id = $1 FOR UPDATE', [String(orderId)], session);
        return rows.length > 0;
    }

    // Every ledger row of one order (bonuses, unallocated amounts and adjustments), oldest first
    async findEntriesForOrder(orderId, session) {
        const { rows } = await query(`${ENTRY_SELECT} WHERE b.order_id = $1 ORDER BY b.created_at, b.id`, [String(orderId)], session);
        return rows.map(toEntry);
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
    async totalsForUser(userId, session) {
        const { rows } = await query(
            `SELECT COALESCE(sum(amount_paise) FILTER (WHERE status = 'credited'), 0) AS unpaid,
                    COALESCE(sum(amount_paise) FILTER (WHERE status = 'paid'), 0) AS paid,
                    count(*) AS count
             FROM level_bonuses WHERE earner_id = $1`,
            [String(userId)],
            session
        );
        return { unpaidPaise: rows[0].unpaid, paidPaise: rows[0].paid, count: rows[0].count };
    }

    /**
     * Members who earned bonuses inside the filters (see buildEarnerFilters, plus onlyUnpaid and sort), with totals over
     * every match: { data, total, page, limit, totalPages, totals }
     */
    async findEarnersPaginated(filters = {}, page = 1, limit = 20) {
        const params = [];
        const cte = earnersCte(filters, params);
        const orderBy = EARNER_SORTS[filters.sort] || EARNER_SORTS.unpaid;
        const [list, totals] = await Promise.all([
            query(
                `${cte} SELECT ${EARNER_COLUMNS} FROM grouped g ${EARNER_JOINS}
                 ORDER BY ${orderBy} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
                [...params, limit, offsetOf(page, limit)]
            ),
            query(totalsQuery(cte), params)
        ]);
        return { ...paginated(list.rows.map(toEarner), totals.rows[0].members, page, limit), totals: toTotals(totals.rows[0]) };
    }

    // Every earner matching the filters (at most `limit`), for CSV export: { rows, total, totals }
    async exportEarners(filters = {}, limit = 5000) {
        const params = [];
        const cte = earnersCte(filters, params);
        const orderBy = EARNER_SORTS[filters.sort] || EARNER_SORTS.unpaid;
        const [list, totals] = await Promise.all([
            query(`${cte} SELECT ${EARNER_COLUMNS} FROM grouped g ${EARNER_JOINS} ORDER BY ${orderBy} LIMIT $${params.length + 1}`, [...params, limit]),
            query(totalsQuery(cte), params)
        ]);
        return { rows: list.rows.map(toEarner), total: totals.rows[0].members, totals: toTotals(totals.rows[0]) };
    }

    /**
     * Ledger rows, newest first. filters: { earnerId, status ('credited' | 'paid' | 'unallocated'), from, to, dateField }
     * (the dates as in buildEarnerFilters)
     */
    async findEntriesPaginated({ earnerId, status, from, to, dateField } = {}, page = 1, limit = 20) {
        const params = [];
        const where = ['TRUE'];
        const add = (value) => {
            params.push(value);
            return `$${params.length}`;
        };
        if (earnerId) where.push(`b.earner_id = ${add(String(earnerId))}`);
        if (status) where.push(`b.status = ${add(status)}`);
        const column = DATE_COLUMNS[dateField] || DATE_COLUMNS.earned;
        if (from) where.push(`${column} >= (${add(from)}::date)::timestamp AT TIME ZONE 'Asia/Kolkata'`);
        if (to) where.push(`${column} < (${add(to)}::date + 1)::timestamp AT TIME ZONE 'Asia/Kolkata'`);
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

    // Every earned bonus row matching the earner filters (at most `limit`), newest first, for CSV export: { rows, total }
    async exportEntries(filters = {}, limit = 20000) {
        const params = [];
        const { joins, where } = buildEarnerFilters(filters, params);
        const [list, count] = await Promise.all([
            query(
                `SELECT b.id, b.kind, b.note, b.created_at, b.paid_at, b.status, b.product_name, b.quantity, b.role_name, b.own_paise,
                        b.compressed_paise, b.amount_paise, b.payout_id, o.order_number,
                        u.first_name, u.last_name, u.email, u.phone, cr.name AS current_role_name,
                        bu.first_name AS buyer_first_name, bu.last_name AS buyer_last_name
                 ${EARNER_FROM} ${joins}
                 LEFT JOIN orders o ON o.id = b.order_id
                 LEFT JOIN network_roles cr ON cr.id = m.role_id
                 LEFT JOIN users bu ON bu.id = b.buyer_id
                 WHERE ${where}
                 ORDER BY b.created_at DESC, b.id DESC
                 LIMIT $${params.length + 1}`,
                [...params, limit]
            ),
            query(`SELECT count(*) AS total ${EARNER_FROM} ${joins} WHERE ${where}`, params)
        ]);
        const rows = list.rows.map((row) =>
            compact({
                _id: row.id,
                kind: row.kind,
                note: row.note,
                createdAt: row.created_at,
                paidAt: row.paid_at,
                status: row.status,
                orderNumber: row.order_number,
                productName: row.product_name,
                quantity: row.quantity,
                buyer: row.buyer_first_name ? compact({ firstName: row.buyer_first_name, lastName: row.buyer_last_name }) : null,
                earner: compact({ firstName: row.first_name, lastName: row.last_name, email: row.email, phone: row.phone }),
                roleName: row.role_name,
                currentRoleName: row.current_role_name,
                ownPaise: row.own_paise,
                compressedPaise: row.compressed_paise,
                amountPaise: row.amount_paise,
                payoutId: row.payout_id
            })
        );
        return { rows, total: count.rows[0].total };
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
