const express = require('express');
const router = express.Router();
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const referralController = require('../../../controllers/user/referral/referral.controller');
const authMiddleware = require('../../../middlewares/auth.middleware');

// Public code lookups: 30 a minute per IP (codes can't be enumerated at any useful speed)
const lookupLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 30,
    keyGenerator: (req) => `referral:${ipKeyGenerator(req.ip)}`,
    message: { success: false, message: 'Too many requests. Please wait a minute.' },
    standardHeaders: true,
    legacyHeaders: false
});

const validateCode = (req, res, next) => {
    if (!/^[A-Za-z0-9-]{4,30}$/.test(req.params.code || '')) {
        return res.status(400).json({ success: false, message: "That referral code isn't valid." });
    }
    next();
};

// Adding a code to a signed-in account: 10 tries per 15 minutes per user
const applyLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    keyGenerator: (req) => `referral-apply:${req.user?.userId || ipKeyGenerator(req.ip)}`,
    message: { success: false, message: 'Too many attempts. Please wait a few minutes.' },
    standardHeaders: true,
    legacyHeaders: false
});

const validateBodyCode = (req, res, next) => {
    const code = req.body?.code;
    if (typeof code !== 'string' || !/^[A-Za-z0-9\s-]{4,20}$/.test(code.trim())) {
        return res.status(400).json({ success: false, message: "That referral code isn't valid." });
    }
    next();
};

// Before /:code (two segments never match it, but keep them first for clarity)
router.get('/me/status', authMiddleware, (req, res) => referralController.myStatus(req, res));
router.post('/apply', authMiddleware, applyLimiter, validateBodyCode, (req, res) => referralController.apply(req, res));

router.get('/:code', lookupLimiter, validateCode, (req, res) => referralController.lookup(req, res));

module.exports = router;
