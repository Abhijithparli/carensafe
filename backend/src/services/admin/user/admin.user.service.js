const userRepository = require('../../../repositories/user/user.repository');
const impersonationRepository = require('../../../repositories/user/impersonation.repository');
const jwtUtil = require('../../../utils/jwt');

const httpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Every response here uses the repository's safe-field allowlist (no password hash or session internals)
class AdminUserService {
    async getAllUsers(page, limit, search) {
        return userRepository.findCustomers({ search: String(search || '') }, page, limit);
    }

    async blockUser(userId) {
        const user = await userRepository.findStatusById(userId);
        if (!user) throw httpError('User not found', 404);
        if (user.isAdmin) throw httpError('Cannot block an admin user', 403);
        if (user.isBlocked) throw httpError('User is already blocked', 400);

        return userRepository.updateBlockStatus(userId, true);
    }

    async unblockUser(userId) {
        const user = await userRepository.findStatusById(userId);
        if (!user) throw httpError('User not found', 404);
        if (!user.isBlocked) throw httpError('User is not blocked', 400);

        return userRepository.updateBlockStatus(userId, false);
    }

    /**
     * "View as customer": a view-only customer session for support. Returns the customer (same shape as a login) and a
     * short-lived access token naming the admin; authMiddleware refuses every change made with it. No refresh token:
     * the session ends when it expires or the page reloads. Every start is written to the audit log.
     */
    async startImpersonation(adminId, userId, { ip, userAgent } = {}) {
        const [admin, user] = await Promise.all([userRepository.findById(adminId), userRepository.findById(userId)]);
        if (!user) throw httpError('User not found', 404);
        if (user.isAdmin) throw httpError("Admin accounts can't be viewed as a customer.", 403);
        if (user.isBlocked) throw httpError('This account is blocked. Unblock it to view it as the customer.', 400);
        if (!admin) throw httpError('Admin access required.', 403);

        const accessToken = jwtUtil.generateImpersonationToken(user, admin._id);
        const expiresAt = new Date(jwtUtil.decodeExpiry(accessToken) * 1000);
        await impersonationRepository.create({ admin, user, ip, userAgent, expiresAt });
        console.warn(`[View as] admin ${admin._id} started a view-only session as user ${user._id}`);

        return {
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                avatarUrl: user.avatarUrl,
                isAdmin: false,
                accountType: user.accountType || 'customer'
            },
            accessToken,
            expiresAt
        };
    }

    async getImpersonations(userId) {
        return impersonationRepository.findRecentForUser(userId);
    }
}

module.exports = new AdminUserService();
