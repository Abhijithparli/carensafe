const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/envValidation');

// Tokens are signed and accepted with this one algorithm only (a token claiming any other, e.g. "none", is rejected)
const ALGORITHM = 'HS256';
const VERIFY_OPTIONS = { algorithms: [ALGORITHM] };
const IMPERSONATION_EXPIRES_IN = '30m';

class JwtUtil {
    generateAccessToken(user) {
        return jwt.sign(
            { userId: user._id },
            env.JWT_ACCESS_SECRET,
            { algorithm: ALGORITHM, expiresIn: env.JWT_ACCESS_EXPIRES_IN }
        );
    }

    // A unique id per token: two tokens issued in the same second would otherwise be identical, and blacklisting one
    // (rotation / logout) would revoke the other
    generateRefreshToken(user) {
        return jwt.sign(
            { userId: user._id },
            env.JWT_REFRESH_SECRET,
            { algorithm: ALGORITHM, expiresIn: env.JWT_REFRESH_EXPIRES_IN, jwtid: crypto.randomUUID() }
        );
    }

    // "View as customer": a customer access token that also names the admin (`imp`). authMiddleware makes every request
    // with it view-only and re-checks the admin each time. Short-lived, and no refresh token ever goes with it.
    generateImpersonationToken(user, adminId) {
        return jwt.sign(
            { userId: user._id, imp: String(adminId) },
            env.JWT_ACCESS_SECRET,
            { algorithm: ALGORITHM, expiresIn: IMPERSONATION_EXPIRES_IN, jwtid: crypto.randomUUID() }
        );
    }

    // `exp` (seconds) of a token this server just signed
    decodeExpiry(token) {
        return jwt.decode(token).exp;
    }

    verifyAccessToken(token) {
        return jwt.verify(token, env.JWT_ACCESS_SECRET, VERIFY_OPTIONS);
    }

    verifyRefreshToken(token) {
        return jwt.verify(token, env.JWT_REFRESH_SECRET, VERIFY_OPTIONS);
    }
}

module.exports = new JwtUtil();