const { query } = require('../../db');

/**
 * Read-only aggregates for a member's own dashboard. Everything is scoped to ONE member: their own bonuses
 * (level_bonuses.earner_id) and their downline (nested set: lft strictly inside their lft..rgt). Timelines take a
 * to_char format and a time zone and return [{ _id: bucket key, ... }]. Bonus amounts are paise; sales are rupees.
 */

const bucket = (column, formatParam, timezoneParam) => `to_char(${column} AT TIME ZONE ${timezoneParam}, ${formatParam})`;

// The member's downline as a subquery on network_members d
const DOWNLINE = `
    network_members d
    JOIN network_members me ON me.user_id = $1 AND d.lft > me.lft AND d.lft < me.rgt`;

class MemberDashboardRepository {
    // ── Own bonus ─────────────────────────────────────────────────────────────────────────────────────────

    // In the window: earned (split into own role amount / passed up from roles below) and how many bonuses
    async earnedInWindow(userId, { start, end }) {
        const { rows } = await query(
            `SELECT COALESCE(sum(amount_paise), 0) AS earned, COALESCE(sum(own_paise), 0) AS own,
                    COALESCE(sum(compressed_paise), 0) AS compressed, count(*) AS bonuses, count(DISTINCT order_id) AS orders
             FROM level_bonuses WHERE earner_id = $1 AND created_at >= $2 AND created_at < $3`,
            [String(userId), start, end]
        );
        return { earnedPaise: rows[0].earned, ownPaise: rows[0].own, compressedPaise: rows[0].compressed, bonuses: rows[0].bonuses, orders: rows[0].orders };
    }

    // All time: earned, owed (credited, not yet paid out), paid out
    async lifetime(userId) {
        const { rows } = await query(
            `SELECT COALESCE(sum(amount_paise), 0) AS earned,
                    COALESCE(sum(amount_paise) FILTER (WHERE status = 'credited'), 0) AS owed,
                    COALESCE(sum(amount_paise) FILTER (WHERE status = 'paid'), 0) AS paid
             FROM level_bonuses WHERE earner_id = $1`,
            [String(userId)]
        );
        return { earnedPaise: rows[0].earned, owedPaise: rows[0].owed, paidPaise: rows[0].paid };
    }

    // Per bucket: [{ _id, own, compressed }] (paise)
    async earningsTimeline(userId, { start, end }, format, timezone) {
        const { rows } = await query(
            `SELECT ${bucket('created_at', '$4', '$5')} AS key, sum(own_paise) AS own, sum(compressed_paise) AS compressed
             FROM level_bonuses WHERE earner_id = $1 AND created_at >= $2 AND created_at < $3 GROUP BY 1`,
            [String(userId), start, end, format, timezone]
        );
        return rows.map((row) => ({ _id: row.key, own: row.own, compressed: row.compressed }));
    }

    // Which products paid them most in the window: [{ productId, name, earnedPaise, units }]
    async earningsByProduct(userId, { start, end }, limit = 5) {
        const { rows } = await query(
            `SELECT product_id, (array_agg(product_name ORDER BY created_at DESC))[1] AS name,
                    sum(amount_paise) AS earned, sum(quantity) AS units
             FROM level_bonuses WHERE earner_id = $1 AND kind = 'order' AND created_at >= $2 AND created_at < $3
             GROUP BY product_id ORDER BY earned DESC, product_id LIMIT $4`,
            [String(userId), start, end, limit]
        );
        return rows.map((row) => ({ productId: row.product_id, name: row.name, earnedPaise: row.earned, units: row.units }));
    }

    // How deep in their team the buying happened (0 = their own orders, 1 = their direct members), in the window:
    // [{ level, earnedPaise, bonuses }]
    async earningsByTeamLevel(userId, { start, end }) {
        const { rows } = await query(
            `SELECT bm.depth - me.depth AS level, sum(b.amount_paise) AS earned, count(*) AS bonuses
             FROM level_bonuses b
             JOIN network_members me ON me.user_id = $1
             JOIN network_members bm ON bm.user_id = b.buyer_id
             WHERE b.earner_id = $1 AND b.created_at >= $2 AND b.created_at < $3
             GROUP BY 1 ORDER BY 1`,
            [String(userId), start, end]
        );
        return rows.map((row) => ({ level: row.level, earnedPaise: row.earned, bonuses: row.bonuses }));
    }

    // Latest bonuses (buyer: first name only)
    async recentBonuses(userId, limit = 6) {
        const { rows } = await query(
            `SELECT b.id, b.kind, b.created_at, b.product_name, b.quantity, b.amount_paise, b.compressed_paise, b.status, u.first_name AS buyer_first_name,
                    b.buyer_id = b.earner_id AS own_order
             FROM level_bonuses b LEFT JOIN users u ON u.id = b.buyer_id
             WHERE b.earner_id = $1 ORDER BY b.created_at DESC, b.id DESC LIMIT $2`,
            [String(userId), limit]
        );
        return rows.map((row) => ({
            _id: row.id,
            // 'adjustment': made by an admin, without product or buyer (the reason isn't included: uplines see this list too)
            kind: row.kind,
            createdAt: row.created_at,
            productName: row.product_name,
            quantity: row.quantity,
            amountPaise: row.amount_paise,
            compressedPaise: row.compressed_paise,
            status: row.status,
            buyerFirstName: row.buyer_first_name || null,
            ownOrder: Boolean(row.own_order)
        }));
    }

    // ── Team ──────────────────────────────────────────────────────────────────────────────────────────────

    async countTeamJoins(userId, { start, end }) {
        const { rows } = await query(`SELECT count(*) AS total FROM ${DOWNLINE} WHERE d.joined_at >= $2 AND d.joined_at < $3`, [String(userId), start, end]);
        return rows[0].total;
    }

    // Team members joining per bucket: [{ _id, joined }]
    async teamJoinTimeline(userId, { start, end }, format, timezone) {
        const { rows } = await query(
            `SELECT ${bucket('d.joined_at', '$4', '$5')} AS key, count(*) AS joined
             FROM ${DOWNLINE} WHERE d.joined_at >= $2 AND d.joined_at < $3 GROUP BY 1`,
            [String(userId), start, end, format, timezone]
        );
        return rows.map((row) => ({ _id: row.key, joined: row.joined }));
    }

    // Delivered sales (after returns) of orders placed by anyone in their team, in the window: { net, orders, buyers }
    async teamSales(userId, { start, end }) {
        const { rows } = await query(
            `SELECT COALESCE(sum(o.total), 0) - COALESCE(sum(r.returned), 0) AS net, count(*) AS orders, count(DISTINCT o.user_id) AS buyers
             FROM orders o
             JOIN ${DOWNLINE} ON d.user_id = o.user_id
             LEFT JOIN LATERAL (SELECT sum(i.line_total) AS returned FROM order_items i WHERE i.order_id = o.id AND i.status = 'returned') r ON TRUE
             WHERE o.order_status IN ('delivered', 'partially_returned')
               AND COALESCE(o.delivered_at, o.created_at) >= $2 AND COALESCE(o.delivered_at, o.created_at) < $3`,
            [String(userId), start, end]
        );
        return { net: rows[0].net, orders: rows[0].orders, buyers: rows[0].buyers };
    }

    // Newest team members: [{ userId, firstName, lastName, role, level, joinedAt }] (names only, as on My Network)
    async recentJoins(userId, limit = 5) {
        const { rows } = await query(
            `SELECT d.user_id, u.first_name, u.last_name, u.avatar_url, r.name AS role_name, r.color AS role_color, d.depth - me.depth AS level, d.joined_at
             FROM ${DOWNLINE}
             JOIN users u ON u.id = d.user_id JOIN network_roles r ON r.id = d.role_id
             ORDER BY d.joined_at DESC, d.user_id LIMIT $2`,
            [String(userId), limit]
        );
        return rows.map((row) => ({
            userId: row.user_id,
            firstName: row.first_name,
            lastName: row.last_name,
            avatarUrl: row.avatar_url,
            role: { name: row.role_name, color: row.role_color },
            level: row.level,
            joinedAt: row.joined_at
        }));
    }

    // Their direct members by team size: [{ userId, firstName, lastName, role, team }]
    async directMembers(userId, limit = 5) {
        const { rows } = await query(
            `SELECT d.user_id, u.first_name, u.last_name, r.name AS role_name, r.color AS role_color, (d.rgt - d.lft - 1) / 2 AS team
             FROM network_members d JOIN users u ON u.id = d.user_id JOIN network_roles r ON r.id = d.role_id
             WHERE d.parent_user_id = $1
             ORDER BY team DESC, u.first_name, d.user_id LIMIT $2`,
            [String(userId), limit]
        );
        return rows.map((row) => ({ userId: row.user_id, firstName: row.first_name, lastName: row.last_name, role: { name: row.role_name, color: row.role_color }, team: row.team }));
    }
}

module.exports = new MemberDashboardRepository();
