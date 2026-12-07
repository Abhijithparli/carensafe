const { query } = require('../../db');

/**
 * Test reset: deletes every NON-admin account and everything that belongs to it, keeping admin accounts and the
 * store's configuration (products, network roles and tags, level-bonus amounts, processed webhook events).
 * Used by scripts/reset-users.js and Admin › Test reset (services/admin/system/admin.system.service.js).
 */

// What a reset removes, counted. Keys are shown to people as-is.
const COUNTS = {
    'customer / network accounts': 'SELECT count(*) FROM users WHERE NOT is_admin',
    'network members': 'SELECT count(*) FROM network_members',
    orders: 'SELECT count(*) FROM orders o JOIN users u ON u.id = o.user_id WHERE NOT u.is_admin',
    payments: 'SELECT count(*) FROM payments p JOIN users u ON u.id = p.user_id WHERE NOT u.is_admin',
    wallets: 'SELECT count(*) FROM wallets w JOIN users u ON u.id = w.user_id WHERE NOT u.is_admin',
    'wallet transactions': 'SELECT count(*) FROM wallet_transactions t JOIN users u ON u.id = t.user_id WHERE NOT u.is_admin',
    'level bonuses': 'SELECT count(*) FROM level_bonuses',
    'bonus payouts': 'SELECT count(*) FROM bonus_payouts p JOIN users u ON u.id = p.user_id WHERE NOT u.is_admin',
    addresses: 'SELECT count(*) FROM addresses a JOIN users u ON u.id = a.user_id WHERE NOT u.is_admin',
    'cart items': 'SELECT count(*) FROM cart_items c JOIN users u ON u.id = c.user_id WHERE NOT u.is_admin',
    'wishlist items': 'SELECT count(*) FROM wishlist_items w JOIN users u ON u.id = w.user_id WHERE NOT u.is_admin'
};

class TestResetRepository {
    // { label: count } of everything a reset would delete
    async counts(session) {
        const counts = {};
        for (const [label, sql] of Object.entries(COUNTS)) counts[label] = (await query(sql, [], session)).rows[0].count;
        return counts;
    }

    async adminEmails(session) {
        const { rows } = await query('SELECT email FROM users WHERE is_admin ORDER BY email', [], session);
        return rows.map((row) => row.email);
    }

    // Admin accounts placed in the network (a reset would leave them with a broken tree)
    async adminsInNetwork(session) {
        const { rows } = await query(
            'SELECT u.email FROM network_members m JOIN users u ON u.id = m.user_id WHERE u.is_admin ORDER BY u.email',
            [],
            session
        );
        return rows.map((row) => row.email);
    }

    async databaseName(session) {
        const { rows } = await query('SELECT current_database() AS name', [], session);
        return rows[0].name;
    }

    /**
     * Deletes it all, inside the caller's transaction (children before parents: payments, wallets, orders, network
     * members and bonus payouts reference users with ON DELETE RESTRICT). Addresses, cart and wishlist items cascade;
     * contact messages, referred_by and created_by are unlinked (SET NULL).
     */
    async deleteAll(session) {
        await query('DELETE FROM level_bonuses', [], session);
        await query('DELETE FROM bonus_payouts p USING users u WHERE u.id = p.user_id AND NOT u.is_admin', [], session);
        await query('DELETE FROM network_members', [], session);
        await query('DELETE FROM payments p USING users u WHERE u.id = p.user_id AND NOT u.is_admin', [], session);
        await query('DELETE FROM wallet_transactions t USING users u WHERE u.id = t.user_id AND NOT u.is_admin', [], session);
        await query('DELETE FROM orders o USING users u WHERE u.id = o.user_id AND NOT u.is_admin', [], session);
        await query('DELETE FROM wallets w USING users u WHERE u.id = w.user_id AND NOT u.is_admin', [], session);
        await query('DELETE FROM users WHERE NOT is_admin', [], session);
    }
}

module.exports = new TestResetRepository();
