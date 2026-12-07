/**
 * Deletes every NON-admin account and everything that belongs to those accounts, keeping admin accounts and the
 * store's configuration (products, network roles and tags, level-bonus amounts).
 *
 *   npm run reset-users                 # shows what would be deleted, changes nothing
 *   npm run reset-users -- --yes        # deletes it
 *
 *   In Docker:  docker compose exec backend node scripts/reset-users.js [--yes]
 *
 * Deleted for non-admin users: the accounts, their orders (items, status history), payments (attempts, refunds),
 * wallets and wallet transactions, level bonuses and bonus payouts, network memberships (the whole network tree),
 * addresses, cart and wishlist items. Kept: admin accounts, products, network roles and tags, bonus amounts, processed
 * webhook events. Contact messages are kept but unlinked from the deleted accounts. Uploaded avatars stay in Cloudinary.
 * The same reset is available in the admin panel (Admin › Test reset) when ALLOW_TEST_RESET=true.
 *
 * One transaction: either everything is deleted or nothing is. Refuses to run with NODE_ENV=production unless
 * --allow-production is also passed.
 */
const env = require('../src/config/envValidation');
const db = require('../src/db');
const testResetRepository = require('../src/repositories/system/testReset.repository');
const networkRepository = require('../src/repositories/network/network.repository');

const CONFIRMED = process.argv.includes('--yes');
const ALLOW_PRODUCTION = process.argv.includes('--allow-production');

const run = async () => {
    if (env.IS_PRODUCTION && !ALLOW_PRODUCTION) {
        throw new Error('NODE_ENV is production. This deletes real customers; pass --allow-production as well if you really mean it.');
    }

    const adminMembers = await testResetRepository.adminsInNetwork();
    if (adminMembers.length > 0) {
        throw new Error(`Admin accounts are in the network (${adminMembers.join(', ')}). Remove them from the network first.`);
    }

    const [database, admins, counts] = await Promise.all([
        testResetRepository.databaseName(),
        testResetRepository.adminEmails(),
        testResetRepository.counts()
    ]);
    console.log(`Database: ${database}`);
    console.log(`Admin accounts kept (${admins.length}): ${admins.join(', ') || 'none'}`);
    console.log('\nTo delete:');
    for (const [label, count] of Object.entries(counts)) console.log(`  ${label.padEnd(28)} ${count}`);

    if (Object.values(counts).every((count) => count === 0)) {
        console.log('\nNothing to delete.');
        return;
    }
    if (!CONFIRMED) {
        console.log('\nNothing was changed. Run again with --yes to delete all of the above.');
        return;
    }

    await db.withTransaction(
        async (session) => {
            await networkRepository.lockTree(session);
            await testResetRepository.deleteAll(session);
            const remaining = Object.entries(await testResetRepository.counts(session)).filter(([, count]) => count > 0);
            if (remaining.length > 0) throw new Error(`Reset incomplete, rolled back: ${remaining.map(([label, count]) => `${count} ${label}`).join(', ')}`);
        },
        { isolation: 'READ COMMITTED' }
    );

    console.log('\nDone: every non-admin account and its data was deleted.');
};

run()
    .catch((error) => {
        console.error(`Reset failed (nothing was changed): ${error.message}`);
        process.exitCode = 1;
    })
    .finally(() => db.close());
