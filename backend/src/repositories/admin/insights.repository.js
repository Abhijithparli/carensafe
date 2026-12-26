const { query } = require('../../db');

/**
 * Read-only aggregates for Admin › Insights (the KPI dashboard). Every windowed query takes a range { start, end }
 * ([start, end)); timelines also take a to_char format and a time zone, and return [{ _id: bucket key, ... }] like
 * the order repository's report queries. Money is rupees for orders, paise for bonuses and wallets (as stored).
 */

const bucket = (column, formatParam, timezoneParam) => `to_char(${column} AT TIME ZONE ${timezoneParam}, ${formatParam})`;

// Orders that never became real orders (payment never completed)
const UNPLACED = `('pending_payment', 'payment_failed', 'payment_expired')`;
// What happened to an order placed in the window, from its current status
const OUTCOME = `
    CASE
        WHEN o.order_status = 'cancelled' THEN 'cancelled'
        WHEN o.order_status IN ('returned', 'partially_returned', 'return_requested') THEN 'returned'
        WHEN o.order_status = 'delivered' THEN 'delivered'
        ELSE 'in_progress'
    END`;

class InsightsRepository {
    // ── Orders ────────────────────────────────────────────────────────────────────────────────────────────

    // Orders placed in the window by outcome: { placed, in_progress, delivered, returned, cancelled }
    async orderOutcomes({ start, end }) {
        const { rows } = await query(
            `SELECT ${OUTCOME} AS outcome, count(*) AS count
             FROM orders o WHERE o.created_at >= $1 AND o.created_at < $2 AND o.order_status NOT IN ${UNPLACED}
             GROUP BY 1`,
            [start, end]
        );
        const result = { placed: 0, in_progress: 0, delivered: 0, returned: 0, cancelled: 0 };
        rows.forEach((row) => {
            result[row.outcome] = row.count;
            result.placed += row.count;
        });
        return result;
    }

    // Placed orders per bucket, split into kept and cancelled: [{ _id, kept, cancelled }]
    async placedVsCancelledTimeline({ start, end }, format, timezone) {
        const { rows } = await query(
            `SELECT ${bucket('o.created_at', '$3', '$4')} AS key,
                    count(*) FILTER (WHERE o.order_status <> 'cancelled') AS kept,
                    count(*) FILTER (WHERE o.order_status = 'cancelled') AS cancelled
             FROM orders o WHERE o.created_at >= $1 AND o.created_at < $2 AND o.order_status NOT IN ${UNPLACED}
             GROUP BY 1`,
            [start, end, format, timezone]
        );
        return rows.map((row) => ({ _id: row.key, kept: row.kept, cancelled: row.cancelled }));
    }

    // Delivered sales (net of returns) split by whether the buyer is in the network: { network, direct } in rupees
    async salesByBuyerType({ start, end }) {
        const { rows } = await query(
            `SELECT (m.user_id IS NOT NULL) AS in_network,
                    COALESCE(sum(o.total), 0) - COALESCE(sum(r.returned), 0) AS net
             FROM orders o
             LEFT JOIN network_members m ON m.user_id = o.user_id
             LEFT JOIN LATERAL (SELECT sum(i.line_total) AS returned FROM order_items i WHERE i.order_id = o.id AND i.status = 'returned') r ON TRUE
             WHERE o.order_status IN ('delivered', 'partially_returned')
               AND COALESCE(o.delivered_at, o.created_at) >= $1 AND COALESCE(o.delivered_at, o.created_at) < $2
             GROUP BY 1`,
            [start, end]
        );
        return { network: rows.find((row) => row.in_network)?.net || 0, direct: rows.find((row) => !row.in_network)?.net || 0 };
    }

    // Open return requests (items) and returned items received back in the window
    async returns({ start, end }) {
        const { rows } = await query(
            `SELECT count(*) FILTER (WHERE status IN ('return_requested', 'return_approved')) AS open,
                    count(*) FILTER (WHERE status = 'returned' AND (return_info ->> 'receivedAt')::timestamptz >= $1
                                     AND (return_info ->> 'receivedAt')::timestamptz < $2) AS received
             FROM order_items
             WHERE status IN ('return_requested', 'return_approved', 'returned')`,
            [start, end]
        );
        return { open: rows[0].open, received: rows[0].received };
    }

    // ── Customers ─────────────────────────────────────────────────────────────────────────────────────────

    // Customer accounts (not admins, not network accounts)
    async customerTotals() {
        const { rows } = await query(
            `SELECT count(*) AS total,
                    count(*) FILTER (WHERE referred_by IS NOT NULL) AS referred,
                    count(*) FILTER (WHERE is_blocked) AS blocked
             FROM users WHERE NOT is_admin AND account_type = 'customer'`
        );
        return rows[0];
    }

    // Customer sign-ups per bucket, referred vs direct: [{ _id, referred, direct }]
    async signupTimeline({ start, end }, format, timezone) {
        const { rows } = await query(
            `SELECT ${bucket('created_at', '$3', '$4')} AS key,
                    count(*) FILTER (WHERE referred_by IS NOT NULL) AS referred,
                    count(*) FILTER (WHERE referred_by IS NULL) AS direct
             FROM users WHERE NOT is_admin AND account_type = 'customer' AND created_at >= $1 AND created_at < $2
             GROUP BY 1`,
            [start, end, format, timezone]
        );
        return rows.map((row) => ({ _id: row.key, referred: row.referred, direct: row.direct }));
    }

    async countSignups({ start, end }) {
        const { rows } = await query(
            `SELECT count(*) AS total, count(*) FILTER (WHERE referred_by IS NOT NULL) AS referred
             FROM users WHERE NOT is_admin AND account_type = 'customer' AND created_at >= $1 AND created_at < $2`,
            [start, end]
        );
        return rows[0];
    }

    /**
     * Buyers in the window: who placed a (not cancelled) order, how many of them had ordered before the window
     * (returning), and the all-time repeat rate (customers with 2+ orders among those with 1+).
     */
    async buyers({ start, end }) {
        const { rows } = await query(
            `WITH placed AS (
                SELECT user_id, created_at FROM orders WHERE order_status NOT IN ${UNPLACED} AND order_status <> 'cancelled'
             ),
             window_buyers AS (SELECT DISTINCT user_id FROM placed WHERE created_at >= $1 AND created_at < $2),
             per_user AS (SELECT user_id, count(*) AS orders FROM placed GROUP BY user_id)
             SELECT (SELECT count(*) FROM window_buyers) AS buyers,
                    (SELECT count(*) FROM window_buyers w WHERE EXISTS (SELECT 1 FROM placed p WHERE p.user_id = w.user_id AND p.created_at < $1)) AS returning,
                    (SELECT count(*) FROM per_user) AS ever_bought,
                    (SELECT count(*) FROM per_user WHERE orders >= 2) AS repeat_buyers`,
            [start, end]
        );
        return rows[0];
    }

    // ── Network ───────────────────────────────────────────────────────────────────────────────────────────

    async networkTotals() {
        const { rows } = await query(
            `SELECT count(*) AS members,
                    count(*) FILTER (WHERE u.is_blocked) AS blocked,
                    count(*) FILTER (WHERE u.account_type = 'customer') AS customers,
                    count(*) FILTER (WHERE m.parent_user_id IS NULL) AS top_level,
                    COALESCE(max(m.depth), -1) + 1 AS levels
             FROM network_members m JOIN users u ON u.id = m.user_id`
        );
        return rows[0];
    }

    async countJoins({ start, end }) {
        const { rows } = await query('SELECT count(*) AS total FROM network_members WHERE joined_at >= $1 AND joined_at < $2', [start, end]);
        return rows[0].total;
    }

    // Members joining per bucket: [{ _id, joined }]
    async joinTimeline({ start, end }, format, timezone) {
        const { rows } = await query(
            `SELECT ${bucket('joined_at', '$3', '$4')} AS key, count(*) AS joined
             FROM network_members WHERE joined_at >= $1 AND joined_at < $2 GROUP BY 1`,
            [start, end, format, timezone]
        );
        return rows.map((row) => ({ _id: row.key, joined: row.joined }));
    }

    // Every role with its member count (rank order): [{ _id, name, rank, color, members, blocked }]
    async membersByRole() {
        const { rows } = await query(
            `SELECT r.id, r.name, r.rank, r.color, count(m.user_id) AS members, count(m.user_id) FILTER (WHERE u.is_blocked) AS blocked
             FROM network_roles r
             LEFT JOIN network_members m ON m.role_id = r.id
             LEFT JOIN users u ON u.id = m.user_id
             GROUP BY r.id ORDER BY r.rank, lower(r.name)`
        );
        return rows.map((row) => ({ _id: row.id, name: row.name, rank: row.rank, color: row.color, members: row.members, blocked: row.blocked }));
    }

    // Members per tree level (1 = top level): [{ level, members }]
    async membersByLevel() {
        const { rows } = await query('SELECT depth + 1 AS level, count(*) AS members FROM network_members GROUP BY depth ORDER BY depth');
        return rows.map((row) => ({ level: row.level, members: row.members }));
    }

    // Largest teams: [{ userId, firstName, lastName, role, team, direct }]
    async topSponsors(limit = 5) {
        const { rows } = await query(
            `SELECT m.user_id, u.first_name, u.last_name, r.name AS role_name, r.color AS role_color,
                    (m.rgt - m.lft - 1) / 2 AS team,
                    (SELECT count(*) FROM network_members c WHERE c.parent_user_id = m.user_id) AS direct
             FROM network_members m JOIN users u ON u.id = m.user_id JOIN network_roles r ON r.id = m.role_id
             WHERE m.rgt - m.lft > 1
             ORDER BY team DESC, direct DESC, u.first_name
             LIMIT $1`,
            [limit]
        );
        return rows.map((row) => ({
            userId: row.user_id,
            firstName: row.first_name,
            lastName: row.last_name,
            role: { name: row.role_name, color: row.role_color },
            team: row.team,
            direct: row.direct
        }));
    }

    // ── Level bonus (paise) ───────────────────────────────────────────────────────────────────────────────

    // Bonus generated in the window: paid to members (credited + since paid) vs kept by the company
    async bonusInWindow({ start, end }) {
        const { rows } = await query(
            `SELECT COALESCE(sum(amount_paise) FILTER (WHERE earner_id IS NOT NULL), 0) AS to_members,
                    COALESCE(sum(amount_paise) FILTER (WHERE earner_id IS NULL), 0) AS unallocated,
                    count(DISTINCT earner_id) AS earners
             FROM level_bonuses WHERE created_at >= $1 AND created_at < $2`,
            [start, end]
        );
        const paid = await query('SELECT COALESCE(sum(amount_paise), 0) AS paid, count(*) AS payouts FROM bonus_payouts WHERE created_at >= $1 AND created_at < $2', [start, end]);
        return { toMembersPaise: rows[0].to_members, unallocatedPaise: rows[0].unallocated, earners: rows[0].earners, paidOutPaise: paid.rows[0].paid, payouts: paid.rows[0].payouts };
    }

    // Owed right now (every unpaid bonus)
    async bonusOwed() {
        const { rows } = await query(
            `SELECT COALESCE(sum(amount_paise), 0) AS owed, count(DISTINCT earner_id) AS members FROM level_bonuses WHERE status = 'credited'`
        );
        return { owedPaise: rows[0].owed, members: rows[0].members };
    }

    // Bonus per bucket: [{ _id, toMembers, unallocated }] (paise)
    async bonusTimeline({ start, end }, format, timezone) {
        const { rows } = await query(
            `SELECT ${bucket('created_at', '$3', '$4')} AS key,
                    COALESCE(sum(amount_paise) FILTER (WHERE earner_id IS NOT NULL), 0) AS to_members,
                    COALESCE(sum(amount_paise) FILTER (WHERE earner_id IS NULL), 0) AS unallocated
             FROM level_bonuses WHERE created_at >= $1 AND created_at < $2 GROUP BY 1`,
            [start, end, format, timezone]
        );
        return rows.map((row) => ({ _id: row.key, toMembers: row.to_members, unallocated: row.unallocated }));
    }

    // Top earners in the window: [{ userId, firstName, lastName, role, earnedPaise, bonuses }]
    async topEarners({ start, end }, limit = 5) {
        const { rows } = await query(
            `SELECT b.earner_id, u.first_name, u.last_name, r.name AS role_name, r.color AS role_color,
                    sum(b.amount_paise) AS earned, count(*) AS bonuses
             FROM level_bonuses b JOIN users u ON u.id = b.earner_id
             LEFT JOIN network_members m ON m.user_id = b.earner_id LEFT JOIN network_roles r ON r.id = m.role_id
             WHERE b.earner_id IS NOT NULL AND b.created_at >= $1 AND b.created_at < $2
             GROUP BY b.earner_id, u.first_name, u.last_name, r.name, r.color
             ORDER BY earned DESC, b.earner_id LIMIT $3`,
            [start, end, limit]
        );
        return rows.map((row) => ({
            userId: row.earner_id,
            firstName: row.first_name,
            lastName: row.last_name,
            role: row.role_name ? { name: row.role_name, color: row.role_color } : null,
            earnedPaise: row.earned,
            bonuses: row.bonuses
        }));
    }

    // ── Wallets (paise) ───────────────────────────────────────────────────────────────────────────────────

    async walletTotals() {
        const { rows } = await query('SELECT COALESCE(sum(balance), 0) AS balance, count(*) FILTER (WHERE balance > 0) AS funded FROM wallets');
        return { balancePaise: rows[0].balance, fundedWallets: rows[0].funded };
    }

    // Completed wallet movements in the window by source: [{ source, type, amountPaise, count }]
    async walletFlows({ start, end }) {
        const { rows } = await query(
            `SELECT source, type, COALESCE(sum(amount), 0) AS amount, count(*) AS count
             FROM wallet_transactions WHERE status = 'completed' AND created_at >= $1 AND created_at < $2
             GROUP BY source, type ORDER BY amount DESC`,
            [start, end]
        );
        return rows.map((row) => ({ source: row.source, type: row.type, amountPaise: row.amount, count: row.count }));
    }

    // ── Inventory ─────────────────────────────────────────────────────────────────────────────────────────

    async inventory(lowStockThreshold) {
        const { rows } = await query(
            `SELECT count(DISTINCT p.id) FILTER (WHERE p.is_active) AS active_products,
                    count(DISTINCT p.id) FILTER (WHERE NOT p.is_active) AS hidden_products,
                    count(*) FILTER (WHERE p.is_active AND v.is_active) AS variants,
                    count(*) FILTER (WHERE p.is_active AND v.is_active AND v.stock = 0) AS out_of_stock,
                    count(*) FILTER (WHERE p.is_active AND v.is_active AND v.stock > 0 AND v.stock <= $1) AS low_stock,
                    COALESCE(sum(v.stock) FILTER (WHERE p.is_active AND v.is_active), 0) AS units,
                    COALESCE(sum(v.stock * v.price) FILTER (WHERE p.is_active AND v.is_active), 0) AS stock_value
             FROM products p LEFT JOIN product_variants v ON v.product_id = p.id`,
            [lowStockThreshold]
        );
        const row = rows[0];
        return {
            activeProducts: row.active_products,
            hiddenProducts: row.hidden_products,
            variants: row.variants,
            outOfStock: row.out_of_stock,
            lowStock: row.low_stock,
            units: row.units,
            stockValue: row.stock_value
        };
    }

    // Orders waiting on the admin right now
    async waitingToShip() {
        const { rows } = await query(`SELECT count(*) AS total FROM orders WHERE order_status IN ('pending', 'confirmed', 'partially_cancelled')`);
        return rows[0].total;
    }
}

module.exports = new InsightsRepository();
