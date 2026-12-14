const userRepository = require('../../../repositories/user/user.repository');
const passwordUtil = require('../../../utils/password');
const jwtUtil = require('../../../utils/jwt');
const redisUtil = require('../../../utils/redis');

const httpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const invalidCredentials = () => httpError('Invalid admin credentials', 401);

const toAdminUser = (user) => ({
    id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    avatarUrl: user.avatarUrl,
    isAdmin: user.isAdmin
});

// A token issued before the account's tokensValidAfter (password reset, stolen token detected) is no longer accepted
const issuedBeforeRevocation = (user, issuedAt) =>
    Boolean(user.tokensValidAfter && issuedAt * 1000 < new Date(user.tokensValidAfter).getTime());

// Puts a token on the Redis blacklist until it would have expired anyway
const revoke = async (decoded, token) => {
    const expiresInSeconds = decoded.exp - Math.floor(Date.now() / 1000);
    if (expiresInSeconds > 0) {
        await redisUtil.setEx(`blacklist:${token}`, expiresInSeconds, 'revoked');
    }
};

/**
 * Admin session: its own access token + refresh token (the controller sets the refresh token as the `adminRefreshToken`
 * cookie, sent only to /api/admin/auth), separate from customer sessions. The admin flag is never trusted from the
 * token: verifyAdmin reads it from the database on every request.
 */
class AdminAuthService {
    async adminLogin({ email, password }) {
        const normalizedEmail = email.trim().toLowerCase();

        const user = await userRepository.findByEmail(normalizedEmail);
        if (!user || !user.isAdmin) throw invalidCredentials();
        // An account without a password (Google-only) can't log in here (bcrypt would throw)
        if (!user.password) throw invalidCredentials();

        const isPasswordValid = await passwordUtil.compare(password, user.password);
        if (!isPasswordValid) throw invalidCredentials();
        if (user.isBlocked) throw httpError('Your account is blocked.', 403);

        return {
            user: toAdminUser(user),
            accessToken: jwtUtil.generateAccessToken(user),
            refreshToken: jwtUtil.generateRefreshToken(user)
        };
    }

    // Rotation: the old refresh token is blacklisted; reusing it later is refused (403)
    async refresh(refreshToken) {
        if (!refreshToken) throw httpError('Admin session not found. Please log in again.', 401);

        if (await redisUtil.get(`blacklist:${refreshToken}`)) {
            throw httpError('Token has been revoked. Please log in again.', 403);
        }

        let decoded;
        try {
            decoded = jwtUtil.verifyRefreshToken(refreshToken);
        } catch {
            throw httpError('Invalid or expired admin session. Please log in again.', 401);
        }

        const user = await userRepository.findById(decoded.userId);
        if (!user) throw httpError('User no longer exists.', 401);
        if (user.isBlocked) throw httpError('Your account is blocked.', 403);
        if (!user.isAdmin) throw httpError('Admin access required.', 403);
        if (issuedBeforeRevocation(user, decoded.iat)) throw httpError('Your session has ended. Please log in again.', 401);

        await revoke(decoded, refreshToken);
        return {
            user: toAdminUser(user),
            accessToken: jwtUtil.generateAccessToken(user),
            refreshToken: jwtUtil.generateRefreshToken(user)
        };
    }

    // Ends the whole admin session: the refresh token and the access token (so a copied access token stops working
    // now, not when it expires). Either may be missing, expired or invalid (nothing to revoke then).
    // Returns the admin's id when a valid token named it (for the audit log), else null.
    async logout(refreshToken, accessToken) {
        let userId = null;
        if (refreshToken) {
            try {
                const decoded = jwtUtil.verifyRefreshToken(refreshToken);
                await revoke(decoded, refreshToken);
                userId = decoded.userId;
            } catch {
                // Already invalid or expired
            }
        }
        if (accessToken) {
            try {
                const decoded = jwtUtil.verifyAccessToken(accessToken);
                await revoke(decoded, accessToken);
                userId = userId || decoded.userId;
            } catch {
                // Already invalid or expired
            }
        }
        return userId;
    }

    async isAccessTokenRevoked(accessToken) {
        return Boolean(await redisUtil.get(`blacklist:${accessToken}`));
    }

    // Every admin API request: the account must exist (401), not be blocked (403), be an admin (403), and this session
    // must not have been ended by a password reset (401). issuedAt: the access token's iat.
    async verifyAdmin(userId, issuedAt) {
        const user = await userRepository.findStatusById(userId);
        if (!user) throw httpError('User no longer exists.', 401);
        if (user.isBlocked) throw httpError('Your account is blocked.', 403);
        if (!user.isAdmin) throw httpError('Admin access required.', 403);
        if (issuedAt !== undefined && issuedBeforeRevocation(user, issuedAt)) {
            throw httpError('Your session has ended. Please log in again.', 401);
        }
    }
}

module.exports = new AdminAuthService();
