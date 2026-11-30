const jwtUtil = require('../utils/jwt');
const adminAuthService = require('../services/admin/auth/admin.auth.service');
const { publicMessage } = require('../utils/publicError');

// Admin API guard: `Authorization: Bearer <admin access token>`, then the account must still be an active admin
// (read from the database on every request). Sets req.user = { userId }. 401 / 403 otherwise.
const adminAuthMiddleware = async (req, res, next) => {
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

    try {
        // Logged out: this access token was revoked with its session
        if (await adminAuthService.isAccessTokenRevoked(token)) {
            return res.status(401).json({
                success: false,
                message: 'Your session has ended. Please log in again.'
            });
        }
        await adminAuthService.verifyAdmin(decoded.userId, decoded.iat);
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: publicMessage(error)
        });
    }

    req.user = { userId: decoded.userId };
    next();
};

module.exports = adminAuthMiddleware;
