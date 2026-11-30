const express = require('express');
const router = express.Router();
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const referralController = require('../../../controllers/user/referral/referral.controller');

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
    if (!/^[A-Za-z0-9-]{4,20}$/.test(req.params.code || '')) {
        return res.status(400).json({ success: false, message: "That referral code isn't valid." });
    }
    next();
};

router.get('/:code', lookupLimiter, validateCode, (req, res) => referralController.lookup(req, res));

module.exports = router;
