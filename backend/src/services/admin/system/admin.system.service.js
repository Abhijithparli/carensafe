const env = require('../../../config/envValidation');
const testResetRepository = require('../../../repositories/system/testReset.repository');
const networkRepository = require('../../../repositories/network/network.repository');
const { withTransaction } = require('../../../utils/transaction');

// What the admin types to confirm a reset (checked here, not only in the UI)
const RESET_CONFIRMATION = 'RESET';

const httpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

/**
 * Admin › Test reset: wipes every non-admin account and its data so the site can be tested from scratch. Only
 * available when ALLOW_TEST_RESET=true (refused at startup with NODE_ENV=production, see config/envValidation.js).
 */
class AdminSystemService {
    // { enabled, database, adminEmails, counts }; counts only when enabled
    async getResetStatus() {
        if (!env.ALLOW_TEST_RESET) return { enabled: false };
        const [database, adminEmails, counts] = await Promise.all([
            testResetRepository.databaseName(),
            testResetRepository.adminEmails(),
            testResetRepository.counts()
        ]);
        return { enabled: true, database, adminEmails, counts, confirmation: RESET_CONFIRMATION };
    }

    async reset({ confirmation }, adminId) {
        if (!env.ALLOW_TEST_RESET) throw httpError('The test reset is turned off on this server (ALLOW_TEST_RESET).', 403);
        if (confirmation !== RESET_CONFIRMATION) throw httpError(`Type ${RESET_CONFIRMATION} to confirm the reset.`, 400);

        const deleted = await withTransaction(
            async (session) => {
                // Same lock as every tree edit, so no member is added or moved while the network is cleared
                await networkRepository.lockTree(session);
                const inNetwork = await testResetRepository.adminsInNetwork(session);
                if (inNetwork.length > 0) {
                    throw httpError(`Admin accounts are in the network (${inNetwork.join(', ')}). Remove them from the network first.`, 409);
                }
                const counts = await testResetRepository.counts(session);
                await testResetRepository.deleteAll(session);
                const left = Object.entries(await testResetRepository.counts(session)).filter(([, count]) => count > 0);
                if (left.length > 0) {
                    throw new Error(`Reset incomplete, rolled back: ${left.map(([label, count]) => `${count} ${label}`).join(', ')}`);
                }
                return counts;
            },
            { isolation: 'READ COMMITTED' }
        );
        console.warn(`[Test reset] admin ${adminId} deleted every non-admin account:`, JSON.stringify(deleted));
        return { deleted };
    }
}

module.exports = new AdminSystemService();
