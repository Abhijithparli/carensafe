const express = require('express');
const router = express.Router();
const networkController = require('../../../controllers/user/network/network.controller');
const authMiddleware = require('../../../middlewares/auth.middleware');
const { validateIdParams, validateMemberDashboardQuery } = require('../../../middlewares/network.validation');

// The logged-in member's own network (read-only)
router.get('/', authMiddleware, (req, res) => networkController.getMyNetwork(req, res));
router.get('/earnings', authMiddleware, (req, res) => networkController.getMyEarnings(req, res));
// Network accounts only (403 otherwise): earnings and team for a period
router.get('/dashboard', authMiddleware, validateMemberDashboardQuery, (req, res) => networkController.getMyDashboard(req, res));
// A member of the caller's downline (404 for anyone else)
router.get('/members/:userId/dashboard', authMiddleware, validateIdParams, validateMemberDashboardQuery, (req, res) =>
    networkController.getMemberDashboard(req, res)
);

module.exports = router;
