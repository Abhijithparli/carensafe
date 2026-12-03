const express = require('express');
const router = express.Router();
const networkController = require('../../../controllers/user/network/network.controller');
const authMiddleware = require('../../../middlewares/auth.middleware');

// The logged-in member's own network (read-only)
router.get('/', authMiddleware, (req, res) => networkController.getMyNetwork(req, res));
router.get('/earnings', authMiddleware, (req, res) => networkController.getMyEarnings(req, res));

module.exports = router;
