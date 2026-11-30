const userRepository = require('../../../repositories/user/user.repository');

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
}

module.exports = new AdminUserService();
