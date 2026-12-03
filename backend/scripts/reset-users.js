/**
 * Deletes every NON-admin account and everything that belongs to those accounts, keeping admin accounts and the
 * store's configuration (products, network roles and tags).
 *
 *   npm run reset-users                 # shows what would be deleted, changes nothing
 *   npm run reset-users -- --yes        # deletes it
 *
 *   In Docker:  docker compose exec backend node scripts/reset-users.js [--yes]
 *
 * Deleted for non-admin users: the accounts, their orders (items, status history), payments (attempts, refunds),
 * wallets and wallet transactions, network memberships (the whole network tree), addresses, cart and wishlist items.
 * Kept: admin accounts, products, network roles and tags, processed webhook events. Contact messages are kept but
 * unlinked from the deleted accounts. Uploaded avatars stay in Cloudinary.
 *
 * One transaction: either everything is deleted or nothing is. Refuses to run with NODE_ENV=production unless
 * --allow-production is also passed.
 */
const env = require('../src/config/envValidation');
const db = require('../src/db');

const CONFIRMED = process.argv.includes('--yes');
const ALLOW_PRODUCTION = process.argv.includes('--allow-production');

// What a reset would remove, counted (and in the same order the deletes run)
const COUNTS = {
    'customer / network accounts': 'SELECT count(*) FROM users WHERE NOT is_admin',
    'network members': 'SELECT count(*) FROM network_members',
    orders: 'SELECT count(*) FROM orders o JOIN users u ON u.id = o.user_id WHERE NOT u.is_admin',
    payments: 'SELECT count(*) FROM payments p JOIN users u ON u.id = p.user_id WHERE NOT u.is_admin',
    wallets: 'SELECT count(*) FROM wallets w JOIN users u ON u.id = w.user_id WHERE NOT u.is_admin',
    'wallet transactions': 'SELECT count(*) FROM wallet_transactions t JOIN users u ON u.id = t.user_id WHERE NOT u.is_admin',
    addresses: 'SELECT count(*) FROM addresses a JOIN users u ON u.id = a.user_id WHERE NOT u.is_admin',
    'cart items': 'SELECT count(*) FROM cart_items c JOIN users u ON u.id = c.user_id WHERE NOT u.is_admin',
    'wishlist items': 'SELECT count(*) FROM wishlist_items w JOIN users u ON u.id = w.user_id WHERE NOT u.is_admin'
};

const countAll = async (client) => {
    const counts = {};
    for (const [label, sql] of Object.entries(COUNTS)) counts[label] = (await client.query(sql)).rows[0].count;
    return counts;
};

const run = async () => {
    if (env.IS_PRODUCTION && !ALLOW_PRODUCTION) {
        throw new Error('NODE_ENV is production. This deletes real customers; pass --allow-production as well if you really mean it.');
    }

    const { rows: admins } = await db.query('SELECT email FROM users WHERE is_admin ORDER BY email');
    // The network tree only ever holds non-admin accounts; an admin in it would be left with a broken tree
    const { rows: adminMembers } = await db.query(
        'SELECT u.email FROM network_members m JOIN users u ON u.id = m.user_id WHERE u.is_admin'
    );
    if (adminMembers.length > 0) {
        throw new Error(`Admin accounts are in the network (${adminMembers.map((row) => row.email).join(', ')}). Remove them from the network first.`);
    }

    const counts = await countAll(db.pool);
    const { rows: [{ name: database }] } = await db.query('SELECT current_database() AS name');
    console.log(`Database: ${database}`);
    console.log(`Admin accounts kept (${admins.length}): ${admins.map((row) => row.email).join(', ') || 'none'}`);
    console.log('\nTo delete:');
    for (const [label, count] of Object.entries(counts)) console.log(`  ${label.padEnd(28)} ${count}`);

    if (counts['customer / network accounts'] === 0 && counts['network members'] === 0) {
        console.log('\nNothing to delete.');
        return;
    }
    if (!CONFIRMED) {
        console.log('\nNothing was changed. Run again with --yes to delete all of the above.');
        return;
    }

    await db.withTransaction(async (client) => {
        // Children before parents (orders, payments and wallets reference users with ON DELETE RESTRICT)
        await client.query('DELETE FROM network_members');
        await client.query('DELETE FROM payments p USING users u WHERE u.id = p.user_id AND NOT u.is_admin');
        await client.query('DELETE FROM wallet_transactions t USING users u WHERE u.id = t.user_id AND NOT u.is_admin');
        await client.query('DELETE FROM orders o USING users u WHERE u.id = o.user_id AND NOT u.is_admin');
        await client.query('DELETE FROM wallets w USING users u WHERE u.id = w.user_id AND NOT u.is_admin');
        // Addresses, cart and wishlist items cascade; contact messages and referred_by are unlinked (SET NULL)
        await client.query('DELETE FROM users WHERE NOT is_admin');

        const left = await countAll(client);
        const remaining = Object.entries(left).filter(([, count]) => count > 0);
        if (remaining.length > 0) throw new Error(`Reset incomplete, rolled back: ${remaining.map(([label, count]) => `${count} ${label}`).join(', ')}`);
    });

    console.log('\nDone: every non-admin account and its data was deleted.');
};

run()
    .catch((error) => {
        console.error(`Reset failed (nothing was changed): ${error.message}`);
        process.exitCode = 1;
    })
    .finally(() => db.close());
