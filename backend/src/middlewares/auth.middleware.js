const jwtUtil = require('../utils/jwt');
const authService = require('../services/user/auth/auth.service');
const adminAuthService = require('../services/admin/auth/admin.auth.service');
const { publicMessage } = require('../utils/publicError');

// While an admin views the site as a customer only reads are allowed (frontend: IMPERSONATION_ERRORS.VIEW_ONLY)
const READ_ONLY_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const VIEW_ONLY_MESSAGE = 'View only: changes are not allowed while viewing as a customer.';

const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Access denied. No token provided.'
        });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
        decoded = jwtUtil.verifyAccessToken(token);
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired access token.'
        });
    }

    let status;
    try {
        // Logged out: this access token was revoked with its session
        if (await authService.isAccessTokenRevoked(token)) {
            return res.status(401).json({
                success: false,
                message: 'Your session has ended. Please log in again.'
            });
        }
        // The account must still exist, not be blocked, and this session must not have been ended (401 / 403)
        status = await authService.verifyActiveUser(decoded.userId, decoded.iat);

        // "View as customer" token (imp = the admin): the admin must still be an active admin, and nothing may change
        if (decoded.imp) {
            await adminAuthService.verifyAdmin(decoded.imp, decoded.iat);
            if (!READ_ONLY_METHODS.has(req.method)) {
                return res.status(403).json({ success: false, message: VIEW_ONLY_MESSAGE });
            }
        }
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: publicMessage(error)
        });
    }

    // accountType: 'customer' | 'network' (network accounts pay online only, see purchasingAccount.middleware)
    req.user = { userId: decoded.userId, accountType: status.accountType || 'customer' };
    if (decoded.imp) req.user.impersonatedBy = decoded.imp;
    next();
};

module.exports = authMiddleware;
