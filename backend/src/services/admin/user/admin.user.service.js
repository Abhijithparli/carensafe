const userRepository = require('../../../repositories/user/user.repository');
const adminAuditService = require('../audit/admin.audit.service');
const passwordUtil = require('../../../utils/password');
const jwtUtil = require('../../../utils/jwt');
const { isUniqueViolation } = require('../../../db');

const httpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Sessions issued before this moment stop working (same rule as a password reset)
const nowToTheSecond = () => new Date(Math.floor(Date.now() / 1000) * 1000);

// Fields an admin may edit, and how an empty value is stored (optional fields become NULL)
const EDITABLE_FIELDS = ['firstName', 'lastName', 'phone', 'email'];
const OPTIONAL_FIELDS = new Set(['lastName', 'phone']);

const normalize = (field, value) => {
    const text = String(value ?? '').trim();
    if (field === 'email') return text.toLowerCase();
    return OPTIONAL_FIELDS.has(field) && text === '' ? null : text;
};

// A customer / network account an admin may manage (404 / 403 otherwise)
const findManageableUser = async (userId) => {
    const user = await userRepository.findById(userId);
    if (!user) throw httpError('User not found', 404);
    if (user.isAdmin) throw httpError("Admin accounts can't be changed here.", 403);
    return user;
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
     * Edits first / last name, phone and email. Returns { user (safe fields), changes: { field: { from, to } } } with
     * only the fields whose value really changed (the audit log records them). The email must stay unique.
     */
    async updateUserDetails(userId, data) {
        const user = await findManageableUser(userId);

        const changes = {};
        for (const field of EDITABLE_FIELDS) {
            if (data[field] === undefined) continue;
            const next = normalize(field, data[field]);
            const current = user[field] ?? null;
            if (next !== current) changes[field] = { from: current, to: next };
        }
        if (Object.keys(changes).length === 0) {
            return { user: await userRepository.findSafeById(userId), changes };
        }

        if (changes.email) {
            const owner = await userRepository.findByEmail(changes.email.to);
            if (owner && String(owner._id) !== String(user._id)) throw httpError('This email is already used by another account.', 409);
        }

        const update = Object.fromEntries(Object.entries(changes).map(([field, { to }]) => [field, to]));
        try {
            const updated = await userRepository.updateDetails(userId, update);
            return { user: updated, changes };
        } catch (error) {
            if (isUniqueViolation(error, 'users_email_key')) throw httpError('This email is already used by another account.', 409);
            throw error;
        }
    }

    /**
     * Sets a new password and logs the user out everywhere (sessions issued before now stop working, as after a
     * password reset). Google-only accounts can then also log in with email + password.
     */
    async setUserPassword(userId, password) {
        const user = await findManageableUser(userId);
        const hashed = await passwordUtil.hash(password);
        await userRepository.updateById(userId, { password: hashed, tokensValidAfter: nowToTheSecond() });
        return { _id: user._id, email: user.email };
    }

    /**
     * "View as customer": a view-only customer session for support. Returns the customer (same shape as a login) and a
     * short-lived access token naming the admin; authMiddleware refuses every change made with it. No refresh token:
     * the session ends when it expires or the page reloads. The audit log records every start.
     */
    async startImpersonation(adminId, userId) {
        const [admin, user] = await Promise.all([userRepository.findById(adminId), userRepository.findById(userId)]);
        if (!user) throw httpError('User not found', 404);
        if (user.isAdmin) throw httpError("Admin accounts can't be viewed as a customer.", 403);
        if (user.isBlocked) throw httpError('This account is blocked. Unblock it to view it as the customer.', 400);
        if (!admin) throw httpError('Admin access required.', 403);

        const accessToken = jwtUtil.generateImpersonationToken(user, admin._id);
        const expiresAt = new Date(jwtUtil.decodeExpiry(accessToken) * 1000);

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
        return adminAuditService.recentImpersonations(userId);
    }
}

module.exports = new AdminUserService();
