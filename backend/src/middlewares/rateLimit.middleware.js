const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

const env = require('../config/envValidation');

// Every /api request: GLOBAL_RATE_LIMIT per IP per 15 minutes (default 600)
const globalRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: env.GLOBAL_RATE_LIMIT,
    message: {
        success: false,
        message: 'Too many requests from this IP, please try again later'
    },
    standardHeaders: true, 
    legacyHeaders: false, 
});

// Orders and payments: 20 requests a minute per logged-in user (per IP otherwise). Place after authMiddleware.
const paymentRateLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 20,
    keyGenerator: (req) => (req.user?.userId ? `user:${req.user.userId}` : ipKeyGenerator(req.ip)),
    message: {
        success: false,
        message: 'Too many attempts. Please wait a minute and try again.'
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Contact form (public): 5 messages per 15 minutes per IP
const contactRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    keyGenerator: (req) => ipKeyGenerator(req.ip),
    message: {
        success: false,
        message: "You've sent several messages already. Please wait a few minutes or call us."
    },
    standardHeaders: true,
    legacyHeaders: false
});

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const tooMany = (message) => ({ success: false, message });

const ONE_HOUR = 60 * 60 * 1000;

// The address a code is sent to (signup / forgot password: email; email change: newEmail)
const recipientOf = (req) => String(req.body?.newEmail || req.body?.email || '').trim().toLowerCase();

// "1.2.3.4:someone@email.com": one IP can't hammer one address, and one address isn't blocked for everyone
const ipAndEmailKey = (req) => `${ipKeyGenerator(req.ip)}:${recipientOf(req)}`;

// Login / Google sign-in (customers and admins): 10 failed attempts per 15 minutes per IP (successful logins don't count)
const authRateLimiter = rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit: 10,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => ipKeyGenerator(req.ip),
    message: tooMany('Too many login attempts. Please wait 15 minutes and try again.'),
    standardHeaders: true,
    legacyHeaders: false
});

/**
 * Anything that emails a code (signup, resend, forgot password, email change). Independent limits, so varying the
 * recipient (or the IP) never buys fresh allowances, and the bcrypt work of signups is capped too:
 *   - 5 per 15 minutes per IP + recipient
 *   - 20 per hour per IP, whatever the recipients
 *   - 5 per hour per recipient, whatever the IPs (nobody's inbox gets flooded)
 *   - 300 per hour for the whole service (caps the email bill / sender reputation damage of a distributed attack)
 * In-memory counters: with several API instances, move these to a shared store (e.g. rate-limit-redis).
 */
const otpSendPerIpAndEmail = rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit: 5,
    keyGenerator: ipAndEmailKey,
    message: tooMany('Too many codes requested. Please wait 15 minutes and try again.'),
    standardHeaders: true,
    legacyHeaders: false
});

const otpSendPerIp = rateLimit({
    windowMs: ONE_HOUR,
    limit: 20,
    keyGenerator: (req) => `otp-ip:${ipKeyGenerator(req.ip)}`,
    message: tooMany('Too many codes requested from this network. Please try again later.'),
    standardHeaders: true,
    legacyHeaders: false
});

const otpSendPerRecipient = rateLimit({
    windowMs: ONE_HOUR,
    limit: 5,
    keyGenerator: (req) => `otp-to:${recipientOf(req)}`,
    message: tooMany('Too many codes were sent to this email address. Please try again later.'),
    standardHeaders: true,
    legacyHeaders: false
});

const otpSendServiceWide = rateLimit({
    windowMs: ONE_HOUR,
    limit: 300,
    keyGenerator: () => 'otp-service',
    message: tooMany('We are sending too many emails right now. Please try again later.'),
    standardHeaders: false,
    legacyHeaders: false
});

const otpSendRateLimiter = [otpSendPerIpAndEmail, otpSendPerIp, otpSendPerRecipient, otpSendServiceWide];

// Code checks (signup, password reset): 10 per 15 minutes per IP + email (each code also allows only 3 wrong tries)
const otpVerifyRateLimiter = rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit: 10,
    keyGenerator: ipAndEmailKey,
    message: tooMany('Too many attempts. Please wait 15 minutes and try again.'),
    standardHeaders: true,
    legacyHeaders: false
});

// Logged-in actions that check the current password: 5 failures per 15 minutes per user. Place after authMiddleware.
const passwordCheckRateLimiter = rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit: 5,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => (req.user?.userId ? `user:${req.user.userId}` : ipKeyGenerator(req.ip)),
    message: tooMany('Too many incorrect password attempts. Please wait 15 minutes and try again.'),
    standardHeaders: true,
    legacyHeaders: false
});

module.exports = {
    globalRateLimiter,
    paymentRateLimiter,
    contactRateLimiter,
    authRateLimiter,
    otpSendRateLimiter,
    otpVerifyRateLimiter,
    passwordCheckRateLimiter
};
