const express = require('express');
const router = express.Router();
const { rateLimit } = require('express-rate-limit');
const networkController = require('../../../controllers/user/network/network.controller');
const authMiddleware = require('../../../middlewares/auth.middleware');
const { validateIdParams, validateMemberDashboardQuery, validateReferralCode } = require('../../../middlewares/network.validation');

// Choosing a referral code: 20 tries an hour per account (each try reveals whether a code is taken)
const referralCodeLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 20,
    keyGenerator: (req) => `referral-code:${req.user.userId}`,
    message: { success: false, message: 'Too many changes. Please try again later.' },
    standardHeaders: true,
    legacyHeaders: false
});

// The logged-in member's own network (read-only)
router.get('/', authMiddleware, (req, res) => networkController.getMyNetwork(req, res));
router.get('/earnings', authMiddleware, (req, res) => networkController.getMyEarnings(req, res));
// Network accounts only (403 otherwise): earnings and team for a period
router.get('/dashboard', authMiddleware, validateMemberDashboardQuery, (req, res) => networkController.getMyDashboard(req, res));
// A member of the caller's downline (404 for anyone else)
router.get('/members/:userId/dashboard', authMiddleware, validateIdParams, validateMemberDashboardQuery, (req, res) =>
    networkController.getMemberDashboard(req, res)
);

// Members who can refer: choose their own referral code
router.put('/referral-code', authMiddleware, referralCodeLimiter, validateReferralCode, (req, res) => networkController.setReferralCode(req, res));

module.exports = router;
